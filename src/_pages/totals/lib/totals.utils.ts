import {
	type Currency,
	getMonthTotals,
	type ICurrencyTotal,
	parseDay,
	type Payment,
	shiftDueByPeriod,
	sumByCurrency,
} from '@/entities/payment';
import type { ICbrRates } from '@/shared/api/rates.api';
import { formatDayMonth, formatMoney, formatMonthName, formatNumber, i18n } from '@/shared/i18n';

export const FORECAST_MONTHS = 6;

const CURRENCIES: Currency[] = ['RUB', 'USD', 'EUR'];

export interface ICurrencyRow {
	currency: Currency;
	amount: number;
	hasPayments: boolean;
	/** Сумма в рублях; `null`, если для валюты платежей нет курса. */
	rub: number | null;
	/** Курс одной единицы в рублях; `null` для рубля и когда курса нет. */
	rate: number | null;
}

export interface IMonthSummary {
	rows: ICurrencyRow[];
	/** Итог в рублях; `null`, если хотя бы для одной валюты платежей нет курса. */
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

function rateOf(currency: Currency, rates: ICbrRates | null): number | null {
	if (currency === 'RUB') return null;

	return rates?.[currency].value ?? null;
}

function toRubCents(currency: Currency, amount: number, rate: number | null): number | null {
	if (currency === 'RUB') return toCents(amount);

	return rate === null ? null : toCents(amount * rate);
}

/** Пересчитывает суммы по валютам в рубли; копейки суммируются целыми числами, валюта без курса даёт `null`. */
export function convertToRub(totals: ICurrencyTotal[], rates: ICbrRates | null): IMonthSummary {
	let totalCents: number | null = 0;

	const rows = CURRENCIES.map((currency): ICurrencyRow => {
		const amount = totals.find((item) => item.currency === currency)?.amount ?? 0;
		const hasPayments = totals.some((item) => item.currency === currency);
		const rate = rateOf(currency, rates);
		const rubCents = toRubCents(currency, amount, rate);

		if (!hasPayments) return { currency, amount, hasPayments, rub: 0, rate };

		totalCents = totalCents === null || rubCents === null ? null : totalCents + rubCents;

		return { currency, amount, hasPayments, rub: rubCents === null ? null : rubCents / 100, rate };
	});

	return { rows, totalRub: totalCents === null ? null : totalCents / 100 };
}

function monthIndex(day: string, today: Date) {
	const date = parseDay(day);

	return (date.getFullYear() - today.getFullYear()) * 12 + date.getMonth() - today.getMonth();
}

/** Собирает суммы по валютам для текущего месяца и пяти следующих; повторения считаются через `shiftDueByPeriod`. */
export function buildForecastTotals(payments: Payment[], today: Date): ICurrencyTotal[][] {
	const buckets: Payment[][] = Array.from({ length: FORECAST_MONTHS }, () => []);

	for (const payment of payments) {
		let due = payment.due;

		if (payment.repeat === 'once') {
			const index = monthIndex(due, today);

			if (index >= 1 && index < FORECAST_MONTHS) buckets[index].push(payment);

			continue;
		}

		while (monthIndex(due, today) < FORECAST_MONTHS) {
			const index = monthIndex(due, today);

			if (index >= 1) buckets[index].push(payment);

			due = shiftDueByPeriod(due, payment.repeat);
		}
	}

	return [getMonthTotals(payments, today).byCurrency, ...buckets.slice(1).map(sumByCurrency)];
}

/** Считает прогноз в рублях на шесть месяцев; `null`, если для платежа в одном из месяцев нет курса. */
export function buildForecast(payments: Payment[], today: Date, rates: ICbrRates | null): IForecastMonth[] | null {
	const months: IForecastMonth[] = [];

	for (const [index, totals] of buildForecastTotals(payments, today).entries()) {
		const { totalRub } = convertToRub(totals, rates);

		if (totalRub === null) return null;

		months.push({ month: new Date(today.getFullYear(), today.getMonth() + index, 1), rub: totalRub });
	}

	return months;
}

/** Форматирует рубли целым числом без знака валюты: «88 285». */
export function formatRubInteger(rub: number): string {
	return formatNumber(rub, 0);
}

/** Форматирует рубли тысячами с одним знаком после запятой: «12,3». */
export function formatThousands(rub: number): string {
	return formatNumber(rub / 1000, 1);
}

/** Форматирует курс с двумя знаками и знаком рубля: «81,20 ₽». */
export function formatRate(value: number): string {
	return formatMoney(value, 'RUB');
}

/** Форматирует сумму в валюте; без платежей показывает ноль без копеек. */
export function formatCurrencyAmount(amount: number, currency: Currency, hasPayments: boolean): string {
	return formatMoney(amount, currency, !hasPayments);
}

/** Подписывает пересчёт строки валюты: «≈ 2 385 ₽ · 95,80», «в этом месяце нет» или пусто для рубля. */
export function formatConversion(row: ICurrencyRow): string {
	if (!row.hasPayments) return i18n.t('totals.noPaymentsThisMonth');

	if (row.currency === 'RUB' || row.rub === null || row.rate === null) return '';

	return `≈ ${formatRubInteger(row.rub)} ₽ · ${formatNumber(row.rate, 2)}`;
}

/** Подписывает изменение курса: «↑ 0,35 за день», «↓ 0,12 за день» или «без изменений». */
export function formatRateDelta(value: number, previous: number): string {
	const cents = Math.round(value * 100) - Math.round(previous * 100);

	if (cents === 0) return i18n.t('totals.rateDeltaSame');

	return i18n.t('totals.rateDeltaPerDay', {
		sign: cents > 0 ? '↑' : '↓',
		value: formatNumber(Math.abs(cents) / 100, 2),
	});
}

/** Форматирует день `ГГГГ-ММ-ДД` как «20 ноября» или «November 20». */
export function formatRateDate(day: string): string {
	return formatDayMonth(parseDay(day));
}

/** Сокращённое название месяца с заглавной буквы и без точки: «Дек». */
export function formatMonthShort(month: Date): string {
	const text = formatMonthName(month, 'short').replace('.', '');

	return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Подписывает, по какому курсу посчитан итог; без курса подпись пустая. */
export function formatRateNote(rates: ICbrRates | null, fromCache: boolean): string {
	if (!rates) return '';

	const date = formatRateDate(rates.date);

	return i18n.t(fromCache ? 'totals.rateNoteCached' : 'totals.rateNoteFresh', { date });
}
