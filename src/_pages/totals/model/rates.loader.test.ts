import { fetchCbrRates, type ICbrRates } from '@/shared/api/rates.api';

import { resolveRates } from './rates.loader';

const mockDatabase = { getAllAsync: jest.fn(), runAsync: jest.fn() };

jest.mock('@/shared/api/rates.api', () => ({ fetchCbrRates: jest.fn() }));
jest.mock('@/shared/db/database', () => ({ openDatabase: () => Promise.resolve(mockDatabase) }));

const mockFetch = jest.mocked(fetchCbrRates);

const fresh: ICbrRates = {
	date: '2026-11-24',
	USD: { value: 81, previous: 80 },
	EUR: { value: 96, previous: 95 },
};

beforeEach(() => {
	jest.spyOn(console, 'warn').mockImplementation();
	mockFetch.mockReset().mockResolvedValue(fresh);
	mockDatabase.getAllAsync.mockReset().mockResolvedValue([]);
	mockDatabase.runAsync.mockReset();
});

describe('курсы ЦБ', () => {
	it('берёт курсы из сети и сохраняет их', async () => {
		expect(await resolveRates()).toEqual({ rates: fresh, source: 'network' });

		expect(mockDatabase.runAsync).toHaveBeenCalledWith(expect.any(String), [
			'USD',
			81,
			80,
			'2026-11-24',
			'EUR',
			96,
			95,
			'2026-11-24',
		]);
	});

	it('показывает свежие курсы, даже если сохранить их не удалось', async () => {
		mockDatabase.runAsync.mockRejectedValue(new Error('нет места'));

		expect(await resolveRates()).toEqual({ rates: fresh, source: 'network' });
	});

	it('без сети берёт сохранённые курсы', async () => {
		mockFetch.mockRejectedValue(new Error('нет сети'));

		mockDatabase.getAllAsync.mockResolvedValue([
			{ code: 'EUR', value: 95.4, previous: 95.5, rate_date: '2026-11-20' },
			{ code: 'USD', value: 80.8, previous: 80.5, rate_date: '2026-11-20' },
		]);

		expect(await resolveRates()).toEqual({
			rates: {
				date: '2026-11-20',
				USD: { value: 80.8, previous: 80.5 },
				EUR: { value: 95.4, previous: 95.5 },
			},
			source: 'cache',
		});
	});

	it('без сети и без сохранённых курсов возвращает пустой результат', async () => {
		mockFetch.mockRejectedValue(new Error('нет сети'));

		expect(await resolveRates()).toEqual({ rates: null, source: 'none' });

		mockDatabase.getAllAsync.mockRejectedValue(new Error('база не читается'));

		expect(await resolveRates()).toEqual({ rates: null, source: 'none' });
	});
});
