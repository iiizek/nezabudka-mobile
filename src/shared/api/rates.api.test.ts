import { fetchCbrRates, parseCbrRates } from './rates.api';

function sample(overrides: Record<string, unknown> = {}) {
	return {
		Date: '2026-11-24T11:30:00+03:00',
		Valute: {
			USD: { Nominal: 1, Value: 80.85, Previous: 80.5 },
			EUR: { Nominal: 1, Value: 95.41, Previous: 95.5 },
		},
		...overrides,
	};
}

describe('parseCbrRates', () => {
	it('разбирает курсы доллара и евро и дату', () => {
		expect(parseCbrRates(sample())).toEqual({
			date: '2026-11-24',
			USD: { value: 80.85, previous: 80.5 },
			EUR: { value: 95.41, previous: 95.5 },
		});
	});

	it('делит курс на номинал', () => {
		const json = sample({
			Valute: {
				USD: { Nominal: 10, Value: 50, Previous: 40 },
				EUR: { Nominal: 1, Value: 1, Previous: 1 },
			},
		});

		expect(parseCbrRates(json).USD).toEqual({ value: 5, previous: 4 });
	});

	it('отклоняет ответ без евро', () => {
		const json = sample({ Valute: { USD: { Nominal: 1, Value: 80, Previous: 80 } } });

		expect(() => parseCbrRates(json)).toThrow();
	});

	it.each([0, -1, '80,5', null])('отклоняет значение %p', (value) => {
		const json = sample({
			Valute: {
				USD: { Nominal: 1, Value: value, Previous: 80 },
				EUR: { Nominal: 1, Value: 95, Previous: 95 },
			},
		});

		expect(() => parseCbrRates(json)).toThrow();
	});

	it('отклоняет нулевой номинал и ответ без даты', () => {
		const zeroNominal = sample({
			Valute: {
				USD: { Nominal: 0, Value: 80, Previous: 80 },
				EUR: { Nominal: 1, Value: 95, Previous: 95 },
			},
		});

		expect(() => parseCbrRates(zeroNominal)).toThrow();
		expect(() => parseCbrRates(sample({ Date: undefined }))).toThrow();
		expect(() => parseCbrRates(null)).toThrow();
	});
});

describe('fetchCbrRates', () => {
	const originalFetch = globalThis.fetch;

	beforeEach(() => {
		jest.useFakeTimers();
	});

	afterEach(() => {
		jest.useRealTimers();
		globalThis.fetch = originalFetch;
	});

	it('возвращает разобранные курсы', async () => {
		globalThis.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => sample() });

		await expect(fetchCbrRates()).resolves.toMatchObject({ date: '2026-11-24' });
	});

	it('отклоняет ответ с ошибкой HTTP', async () => {
		globalThis.fetch = jest.fn().mockResolvedValue({ ok: false, status: 503, json: async () => ({}) });

		await expect(fetchCbrRates()).rejects.toThrow('503');
	});

	it('обрывает запрос через 10 секунд', async () => {
		globalThis.fetch = jest.fn(
			(_url: unknown, init?: RequestInit) =>
				new Promise((_resolve, reject) => {
					init?.signal?.addEventListener('abort', () => reject(new Error('aborted')));
				})
		) as unknown as typeof fetch;

		const assertion = expect(fetchCbrRates()).rejects.toThrow('aborted');
		await jest.advanceTimersByTimeAsync(10_000);

		await assertion;
	});
});
