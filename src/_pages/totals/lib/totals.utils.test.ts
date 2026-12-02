import type { Payment } from '@/entities/payment';

import type { ICbrRates } from '@/shared/api/rates.api';
import { i18n } from '@/shared/i18n';

import {
	buildForecast,
	buildForecastTotals,
	convertToRub,
	formatConversion,
	formatMonthShort,
	formatRateDate,
	formatRateDelta,
	formatRate,
	formatRateNote,
} from './totals.utils';

const rates: ICbrRates = {
	date: '2026-11-24',
	USD: { value: 80.85, previous: 80.5 },
	EUR: { value: 95.8, previous: 95.8 },
};

function payment(overrides: Partial<Payment>): Payment {
	return {
		id: 'p',
		name: 'Платёж',
		amount: 1000,
		currency: 'RUB',
		due: '2026-11-25',
		repeat: 'month',
		remindDays: 1,
		note: '',
		...overrides,
	};
}

/** Intl ставит неразрывные пробелы; в тестах сравниваем с обычными. */
function plain(text: string) {
	return text.replace(/[  ]/g, ' ');
}

describe('convertToRub', () => {
	it('пересчитывает евро по курсу и считает итог', () => {
		const summary = convertToRub(
			[
				{ currency: 'RUB', amount: 85900 },
				{ currency: 'EUR', amount: 24.9 },
			],
			rates
		);

		expect(summary.totalRub).toBe(88285.42);
		expect(summary.rows.map((row) => row.currency)).toEqual(['RUB', 'USD', 'EUR']);
		expect(summary.rows[2].rub).toBe(2385.42);
	});

	it('не накапливает ошибку вещественных чисел', () => {
		const summary = convertToRub(
			[
				{ currency: 'RUB', amount: 0.1 },
				{ currency: 'USD', amount: 0.2 },
			],
			{ ...rates, USD: { value: 1.5, previous: 1.5 } }
		);

		expect(summary.totalRub).toBe(0.4);
	});

	it('возвращает null вместо рублей, если нет курса нужной валюты', () => {
		const summary = convertToRub([{ currency: 'EUR', amount: 10 }], null);

		expect(summary.totalRub).toBeNull();
		expect(summary.rows[2].rub).toBeNull();
	});

	it('считает рубли без курсов и валюту без платежей нулём', () => {
		const summary = convertToRub([{ currency: 'RUB', amount: 500 }], null);

		expect(summary.totalRub).toBe(500);
		expect(summary.rows[1]).toMatchObject({ hasPayments: false, amount: 0, rub: 0 });
	});

	it('даёт ноль для пустого месяца', () => {
		expect(convertToRub([], null).totalRub).toBe(0);
	});
});

describe('buildForecastTotals', () => {
	const today = new Date('2026-11-24T10:00:00');
	const amountsOf = (payments: Payment[]) =>
		buildForecastTotals(payments, today).map((month) => month.find((item) => item.currency === 'RUB')?.amount ?? 0);

	it('считает ежемесячный платёж во всех шести месяцах', () => {
		expect(amountsOf([payment({})])).toEqual([1000, 1000, 1000, 1000, 1000, 1000]);
	});

	it('считает разовый платёж только в месяц срока', () => {
		const once = payment({ repeat: 'once', amount: 5000, due: '2027-01-15' });

		expect(amountsOf([once])).toEqual([0, 0, 5000, 0, 0, 0]);
	});

	it('считает ежегодный платёж один раз в окне', () => {
		const yearly = payment({ repeat: 'year', due: '2027-02-10' });

		expect(amountsOf([yearly])).toEqual([0, 0, 0, 1000, 0, 0]);
	});

	it('считает недельный платёж в будущем месяце каждый раз', () => {
		const weekly = payment({ repeat: 'week', amount: 100, due: '2026-11-26' });

		// Декабрь 2026: 3, 10, 17, 24, 31
		expect(amountsOf([weekly])[1]).toBe(500);
	});

	it('делает первый месяц равным итогу месяца без повторов', () => {
		const weekly = payment({ repeat: 'week', amount: 100, due: '2026-11-26' });

		expect(amountsOf([weekly])[0]).toBe(100);
	});

	it('переходит через стык года и сохраняет 31 января', () => {
		const decToday = new Date('2026-12-02T10:00:00');
		const once = payment({ repeat: 'once', due: '2027-01-31' });
		const totals = buildForecastTotals([once], decToday);

		expect(totals[1]).toEqual([{ currency: 'RUB', amount: 1000 }]);
		expect(formatMonthShort(new Date(2027, 0, 1))).toBe('Янв');
	});

	it('не включает просрочку с прошлого месяца в текущий, но включает её повторения', () => {
		const overdue = payment({ due: '2026-10-20' });

		expect(amountsOf([overdue])).toEqual([0, 1000, 1000, 1000, 1000, 1000]);
	});

	it('даёт нули при пустом списке', () => {
		expect(amountsOf([])).toEqual([0, 0, 0, 0, 0, 0]);
	});
});

describe('buildForecast', () => {
	const today = new Date('2026-11-24T10:00:00');

	it('пересчитывает месяцы в рубли и подписывает первые дни месяцев', () => {
		const forecast = buildForecast([payment({ currency: 'EUR', amount: 10 })], today, rates);

		expect(forecast?.[0].rub).toBe(958);
		expect(forecast?.[1].month).toEqual(new Date(2026, 11, 1));
		expect(forecast).toHaveLength(6);
	});

	it('возвращает null, если не хватает курса', () => {
		expect(buildForecast([payment({ currency: 'USD' })], today, null)).toBeNull();
	});

	it('показывает рублёвый прогноз без курсов', () => {
		expect(buildForecast([payment({})], today, null)?.[5].rub).toBe(1000);
	});
});

describe('форматирование', () => {
	it('подписывает рост, падение и отсутствие изменений курса', () => {
		expect(plain(formatRateDelta(81.2, 80.85))).toBe('↑ 0,35 за день');
		expect(plain(formatRateDelta(80.73, 80.85))).toBe('↓ 0,12 за день');
		expect(formatRateDelta(95.8, 95.8)).toBe('без изменений');
	});

	it('форматирует дату курса и подпись источника', () => {
		expect(formatRateDate('2026-11-20')).toBe('20 ноября');
		expect(formatRateNote(rates, false)).toBe('По курсу ЦБ на 24 ноября');
		expect(formatRateNote(rates, true)).toBe('По сохранённому курсу ЦБ от 24 ноября');
		expect(formatRateNote(null, false)).toBe('');
	});

	it('подписывает пересчёт строки валюты', () => {
		const rows = convertToRub(
			[
				{ currency: 'RUB', amount: 100 },
				{ currency: 'EUR', amount: 24.9 },
			],
			rates
		).rows;

		expect(plain(formatConversion(rows[2]))).toBe('≈ 2 385 ₽ · 95,80');
		expect(formatConversion(rows[1])).toBe('в этом месяце нет');
		expect(formatConversion(rows[0])).toBe('');
	});
});

describe('подписи курсов на английском', () => {
	afterEach(async () => {
		await i18n.changeLanguage('ru');
	});

	it('форматирует даты, курсы и месяцы по-английски', async () => {
		await i18n.changeLanguage('en');

		expect(formatRateDate('2026-11-20')).toBe('November 20');
		expect(formatRateNote(rates, false)).toBe('At the CBR rate on November 24');
		expect(formatMonthShort(new Date(2027, 0, 1))).toBe('Jan');
		expect(formatRateDelta(81.2, 80.85)).toBe('↑ 0.35 per day');
		expect(formatRateDelta(95.8, 95.8)).toBe('no change');
		expect(formatRate(81.2)).toBe('₽81.20');
	});
});
