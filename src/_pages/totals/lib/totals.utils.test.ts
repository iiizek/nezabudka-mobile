import type { Payment } from '@/entities/payment';
import type { ICbrRates } from '@/shared/api/rates.api';

import {
	buildForecast,
	convertToRub,
	formatConversion,
	formatMonthShort,
	formatRateDelta,
	formatRateNote,
} from './totals.utils';

const today = new Date('2026-11-24T10:00:00');

const rates: ICbrRates = {
	date: '2026-11-24',
	USD: { value: 80.85, previous: 80.5 },
	EUR: { value: 95.8, previous: 95.8 },
};

const rent: Payment = {
	id: 'p1',
	name: 'Аренда',
	amount: 1000,
	currency: 'RUB',
	due: '2026-11-25',
	repeat: 'month',
	remindDays: 1,
	note: '',
};

describe('пересчёт в рубли', () => {
	it('переводит валюты по курсу и складывает всё в рублях', () => {
		const { rows, totalRub } = convertToRub(
			[
				{ currency: 'RUB', amount: 85900 },
				{ currency: 'EUR', amount: 24.9 },
			],
			rates
		);

		expect(rows.map(({ currency, rub }) => [currency, rub])).toEqual([
			['RUB', 85900],
			['USD', 0],
			['EUR', 2385.42],
		]);

		expect(totalRub).toBe(88285.42);
	});

	it('складывает 0,1 и 0,2 рубля ровно в 0,3', () => {
		const { totalRub } = convertToRub(
			[
				{ currency: 'RUB', amount: 0.1 },
				{ currency: 'USD', amount: 0.2 },
			],
			{ ...rates, USD: { value: 1, previous: 1 } }
		);

		expect(totalRub).toBe(0.3);
	});

	it('без курса считает рубли, но не итог с другой валютой', () => {
		expect(convertToRub([{ currency: 'RUB', amount: 500 }], null).totalRub).toBe(500);
		expect(convertToRub([{ currency: 'EUR', amount: 10 }], null).totalRub).toBeNull();
	});
});

describe('прогноз на полгода', () => {
	it.each<[string, Partial<Payment>, number[]]>([
		['ежемесячный', {}, [1000, 1000, 1000, 1000, 1000, 1000]],
		['еженедельный', { repeat: 'week', due: '2026-11-10' }, [1000, 5000, 4000, 4000, 5000, 4000]],
		['ежегодный', { repeat: 'year', due: '2027-02-10' }, [0, 0, 0, 1000, 0, 0]],
		['разовый', { repeat: 'once', due: '2027-01-15' }, [0, 0, 1000, 0, 0, 0]],
		['просроченный в прошлом месяце', { due: '2026-10-20' }, [0, 1000, 1000, 1000, 1000, 1000]],
	])('раскладывает по месяцам %s платёж', (_kind, values, expected) => {
		const forecast = buildForecast([{ ...rent, ...values }], today, null);

		expect(forecast?.map(({ rub }) => rub)).toEqual(expected);
	});

	it('пересчитывает валюту по курсу', () => {
		const forecast = buildForecast([{ ...rent, currency: 'EUR', amount: 10 }], today, rates);

		expect(forecast?.[1]).toEqual({ month: new Date(2026, 11, 1), rub: 958 });
	});

	it('не строится, если для валюты нет курса', () => {
		expect(buildForecast([{ ...rent, currency: 'USD' }], today, null)).toBeNull();
	});
});

describe('подписи', () => {
	it('показывают рост и падение курса', () => {
		expect(formatRateDelta(81.2, 80.85)).toBe('↑ 0,35 за день');
		expect(formatRateDelta(80.73, 80.85)).toBe('↓ 0,12 за день');
		expect(formatRateDelta(95.8, 95.8)).toBe('без изменений');
	});

	it('отличают свежий курс от сохранённого', () => {
		expect(formatRateNote(rates, false)).toBe('По курсу ЦБ на 24 ноября');
		expect(formatRateNote(rates, true)).toBe('По сохранённому курсу ЦБ от 24 ноября');
		expect(formatRateNote(null, false)).toBe('');
	});

	it('объясняют пересчёт каждой валюты', () => {
		const { rows } = convertToRub(
			[
				{ currency: 'RUB', amount: 100 },
				{ currency: 'EUR', amount: 24.9 },
			],
			rates
		);

		expect(rows.map((row) => formatConversion(row).replace(/\s/g, ' '))).toEqual([
			'',
			'в этом месяце нет',
			'≈ 2 385 ₽ · 95,80',
		]);
	});

	it('сокращают месяц до трёх букв без точки', () => {
		expect(formatMonthShort(new Date(2027, 0, 1))).toBe('Янв');
	});
});
