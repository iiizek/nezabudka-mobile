import { fetchCbrRates, parseCbrRates } from './rates.api';

const usd = { Nominal: 1, Value: 80.85, Previous: 80.5 };
const eur = { Nominal: 1, Value: 95.41, Previous: 95.5 };
const response = { Date: '2026-11-24T11:30:00+03:00', Valute: { USD: usd, EUR: eur } };

describe('ответ ЦБ', () => {
	it('содержит дату и курсы доллара и евро', () => {
		expect(parseCbrRates(response)).toEqual({
			date: '2026-11-24',
			USD: { value: 80.85, previous: 80.5 },
			EUR: { value: 95.41, previous: 95.5 },
		});
	});

	it('может указывать курс за несколько единиц валюты', () => {
		const forTen = { Nominal: 10, Value: 50, Previous: 40 };

		expect(parseCbrRates({ ...response, Valute: { USD: forTen, EUR: eur } }).USD).toEqual({
			value: 5,
			previous: 4,
		});
	});

	it.each([
		['нет даты', { Date: undefined }],
		['нет евро', { Valute: { USD: usd } }],
		['курс равен нулю', { Valute: { USD: { ...usd, Value: 0 }, EUR: eur } }],
		['курс записан текстом', { Valute: { USD: { ...usd, Value: '80,5' }, EUR: eur } }],
	])('не принимается, если в нём %s', (_problem, changes) => {
		expect(() => parseCbrRates({ ...response, ...changes })).toThrow();
	});
});

describe('запрос к ЦБ', () => {
	const originalFetch = globalThis.fetch;

	beforeEach(() => jest.useFakeTimers());

	afterEach(() => {
		jest.useRealTimers();
		globalThis.fetch = originalFetch;
	});

	it('обрывается, если ответа нет 10 секунд', async () => {
		globalThis.fetch = (_url, init) =>
			new Promise((_resolve, reject) => {
				init?.signal?.addEventListener('abort', () => reject(new Error('запрос прерван')));
			});

		const request = expect(fetchCbrRates()).rejects.toThrow('запрос прерван');
		await jest.advanceTimersByTimeAsync(10_000);

		await request;
	});
});
