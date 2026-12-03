import type { ICbrRates } from '@/shared/api/rates.api';

import { resolveRates } from './rates.loader';

const fresh: ICbrRates = {
	date: '2026-11-24',
	USD: { value: 81, previous: 80 },
	EUR: { value: 96, previous: 95 },
};

const stored: ICbrRates = { ...fresh, date: '2026-11-20' };

function createDeps() {
	return {
		fetchRates: jest.fn<Promise<ICbrRates>, []>().mockResolvedValue(fresh),
		readCache: jest.fn<Promise<ICbrRates | null>, []>().mockResolvedValue(stored),
		writeCache: jest.fn<Promise<void>, [ICbrRates]>().mockResolvedValue(undefined),
	};
}

describe('resolveRates', () => {
	beforeEach(() => {
		jest.spyOn(console, 'warn').mockImplementation(() => undefined);
	});

	afterEach(() => {
		jest.restoreAllMocks();
	});

	it('возвращает курс из сети и записывает его', async () => {
		const deps = createDeps();

		await expect(resolveRates(deps)).resolves.toEqual({ rates: fresh, source: 'network' });
		expect(deps.writeCache).toHaveBeenCalledWith(fresh);
		expect(deps.readCache).not.toHaveBeenCalled();
	});

	it('берёт сохранённый курс, если сеть не ответила', async () => {
		const deps = createDeps();
		deps.fetchRates.mockRejectedValue(new Error('нет сети'));

		await expect(resolveRates(deps)).resolves.toEqual({ rates: stored, source: 'cache' });
		expect(deps.writeCache).not.toHaveBeenCalled();
	});

	it('возвращает none, если нет ни сети, ни сохранённого курса', async () => {
		const deps = createDeps();
		deps.fetchRates.mockRejectedValue(new Error('нет сети'));
		deps.readCache.mockResolvedValue(null);

		await expect(resolveRates(deps)).resolves.toEqual({ rates: null, source: 'none' });
	});

	it('показывает свежий курс, даже если запись не удалась', async () => {
		const deps = createDeps();
		deps.writeCache.mockRejectedValue(new Error('диск полон'));

		await expect(resolveRates(deps)).resolves.toEqual({ rates: fresh, source: 'network' });
	});

	it('возвращает none, если не удалось прочитать сохранённый курс', async () => {
		const deps = createDeps();
		deps.fetchRates.mockRejectedValue(new Error('нет сети'));
		deps.readCache.mockRejectedValue(new Error('база закрыта'));

		await expect(resolveRates(deps)).resolves.toEqual({ rates: null, source: 'none' });
	});
});
