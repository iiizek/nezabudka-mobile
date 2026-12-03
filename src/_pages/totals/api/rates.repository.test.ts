import type { ICbrRates } from '@/shared/api/rates.api';

import { loadRates, type RatesDatabase, saveRates } from './rates.repository';

const rates: ICbrRates = {
	date: '2026-11-24',
	USD: { value: 80.85, previous: 80.5 },
	EUR: { value: 95.41, previous: 95.5 },
};

function createFakeDatabase(rows: unknown[] = []) {
	const runs: unknown[][] = [];

	const db = {
		getAllAsync: async () => rows,
		runAsync: async (...args: unknown[]) => {
			runs.push(args);
		},
		withTransactionAsync: async (task: () => Promise<void>) => task(),
	} as unknown as RatesDatabase;

	return { db, runs };
}

describe('saveRates', () => {
	it('записывает обе валюты с датой', async () => {
		const { db, runs } = createFakeDatabase();

		await saveRates(db, rates);

		expect(runs.map((args) => args.slice(1))).toEqual([
			['USD', 80.85, 80.5, '2026-11-24'],
			['EUR', 95.41, 95.5, '2026-11-24'],
		]);
	});
});

describe('loadRates', () => {
	const usd = { code: 'USD', value: 80.85, previous: 80.5, rate_date: '2026-11-24' };
	const eur = { code: 'EUR', value: 95.41, previous: 95.5, rate_date: '2026-11-24' };

	it('собирает курсы из строк', async () => {
		const { db } = createFakeDatabase([eur, usd]);

		await expect(loadRates(db)).resolves.toEqual(rates);
	});

	it('считает кеш пустым, если не хватает валюты', async () => {
		const { db } = createFakeDatabase([usd]);

		await expect(loadRates(db)).resolves.toBeNull();
	});

	it('пропускает строку с нечисловым значением и считает кеш пустым', async () => {
		const { db } = createFakeDatabase([
			usd,
			{ ...eur, value: 'много' },
			{ code: 'GBP', value: 1, previous: 1, rate_date: '2026-11-24' },
		]);

		await expect(loadRates(db)).resolves.toBeNull();
	});

	it('игнорирует лишнюю валюту', async () => {
		const { db } = createFakeDatabase([usd, eur, { code: 'GBP', value: 1, previous: 1, rate_date: 'нет' }]);

		await expect(loadRates(db)).resolves.toEqual(rates);
	});
});
