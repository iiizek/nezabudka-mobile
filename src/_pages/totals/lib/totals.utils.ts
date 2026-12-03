import {
	currencies,
	type Currency,
	getMonthTotals,
	type ICurrencyTotal,
	parseDay,
	type Payment,
	shiftDueByPeriod,
	sumByCurrency,
} from '@/entities/payment';
import type { ICbrRates } from '@/shared/api/rates.api';
import { formatDayMonth, formatMonthName, formatNumber, i18n } from '@/shared/i18n';

const FORECAST_MONTHS = 6;

export interface ICurrencyRow {
	currency: Currency;
	amount: number;
	hasPayments: boolean;
	/** Сумма в рублях; `null`, если она в валюте, а курса нет. */
	rub: number | null;
	/** Курс в рублях; `null` для рубля и когда курса нет. */
	rate: number | null;
}

export interface IRubTotals {
	rows: ICurrencyRow[];
	/** Итог в рублях; `null`, если хотя бы одну сумму не пересчитать. */
	totalRub: number | null;
}

export interface IForecastMonth {
	/** Первый день месяца. */
	month: Date;
	rub: number;
}

function toCents(amount: number) {
	return Math.round(amount * 100);
}

function toCurrencyRow(currency: Currency, totals: ICurrencyTotal[], rates: ICbrRates | null): ICurrencyRow {
	const rate = currency === 'RUB' ? null : (rates?.[currency].value ?? null);
	const total = totals.find((item) => item.currency === currency);

	if (!total) return { currency, amount: 0, hasPayments: false, rub: 0, rate };

	const row = { currency, amount: total.amount, hasPayments: true, rate };

	if (currency === 'RUB') return { ...row, rub: total.amount };

	return { ...row, rub: rate === null ? null : toCents(total.amount * rate) / 100 };
}

/** Пересчитывает суммы по валютам в рубли. */
export function convertToRub(totals: ICurrencyTotal[], rates: ICbrRates | null): IRubTotals {
	const rows = currencies.map((currency) => toCurrencyRow(currency, totals, rates));

	if (rows.some((row) => row.rub === null)) return { rows, totalRub: null };

	// Складываем целые копейки, чтобы не накапливать погрешность.
	const totalCents = rows.reduce((sum, row) => sum + toCents(row.rub ?? 0), 0);

	return { rows, totalRub: totalCents / 100 };
}

function monthsUntil(day: string, today: Date) {
	const date = parseDay(day);

	return (date.getFullYear() - today.getFullYear()) * 12 + date.getMonth() - today.getMonth();
}

/** Раскладывает платежи с повторами по месяцам: текущий и пять следующих. */
function buildForecastTotals(payments: Payment[], today: Date): ICurrencyTotal[][] {
	const months: Payment[][] = Array.from({ length: FORECAST_MONTHS }, () => []);

	for (const payment of payments) {
		let due = payment.due;
		let index = monthsUntil(due, today);

		while (index < FORECAST_MONTHS) {
			if (index > 0) months[index].push(payment);

			if (payment.repeat === 'once') break;

			due = shiftDueByPeriod(due, payment.repeat);
			index = monthsUntil(due, today);
		}
	}

	// Текущий месяц считается так же, как на вкладке «Платежи», чтобы суммы совпадали.
	return [getMonthTotals(payments, today).byCurrency, ...months.slice(1).map(sumByCurrency)];
}

/** Считает прогноз на полгода в рублях; `null`, если для какой-то валюты нет курса. */
export function buildForecast(payments: Payment[], today: Date, rates: ICbrRates | null): IForecastMonth[] | null {
	const months: IForecastMonth[] = [];

	for (const [index, totals] of buildForecastTotals(payments, today).entries()) {
		const { totalRub } = convertToRub(totals, rates);

		if (totalRub === null) return null;

		months.push({ month: new Date(today.getFullYear(), today.getMonth() + index, 1), rub: totalRub });
	}

	return months;
}

/** Форматирует рубли без копеек и знака валюты: «88 285». */
export function formatRubInteger(rub: number): string {
	return formatNumber(rub, 0);
}

/** Форматирует рубли в тысячах: «12,3». */
export function formatThousands(rub: number): string {
	return formatNumber(rub / 1000, 1);
}

/** Подписывает пересчёт валюты в рубли: «≈ 2 385 ₽ · 95,80»; у рубля подписи нет. */
export function formatConversion(row: ICurrencyRow): string {
	if (!row.hasPayments) return i18n.t('totals.noPaymentsThisMonth');

	if (row.rub === null || row.rate === null) return '';

	return `≈ ${formatRubInteger(row.rub)} ₽ · ${formatNumber(row.rate, 2)}`;
}

/** Подписывает изменение курса: «↑ 0,35 за день» или «без изменений». */
export function formatRateDelta(value: number, previous: number): string {
	const cents = toCents(value) - toCents(previous);

	if (cents === 0) return i18n.t('totals.rateDeltaSame');

	return i18n.t('totals.rateDeltaPerDay', {
		sign: cents > 0 ? '↑' : '↓',
		value: formatNumber(Math.abs(cents) / 100, 2),
	});
}

/** Форматирует день `ГГГГ-ММ-ДД` как «20 ноября». */
export function formatRateDate(day: string): string {
	return formatDayMonth(parseDay(day));
}

/** Сокращает название месяца: «Дек». */
export function formatMonthShort(month: Date): string {
	const text = formatMonthName(month, 'short').replace('.', '');

	return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Подписывает, по какому курсу посчитан итог. */
export function formatRateNote(rates: ICbrRates | null, fromCache: boolean): string {
	if (!rates) return '';

	const date = formatRateDate(rates.date);

	return i18n.t(fromCache ? 'totals.rateNoteCached' : 'totals.rateNoteFresh', { date });
}
