import { type MigratableDatabase, runMigrations } from './migrations';

function createFakeDatabase(initialVersion: number) {
	const calls: string[] = [];
	let version = initialVersion;

	const db: MigratableDatabase = {
		getFirstAsync: (async () => ({ user_version: version })) as MigratableDatabase['getFirstAsync'],
		execAsync: async (sql: string) => {
			calls.push(sql);
			const match = /PRAGMA user_version = (\d+)/.exec(sql);

			if (match) version = Number(match[1]);
		},
		withTransactionAsync: async (task: () => Promise<void>) => {
			calls.push('BEGIN');
			await task();
			calls.push('COMMIT');
		},
	};

	return { db, calls, getVersion: () => version };
}

describe('runMigrations', () => {
	it('применяет все миграции пустой базе по порядку', async () => {
		const { db, calls, getVersion } = createFakeDatabase(0);

		await runMigrations(db, ['A', 'B']);

		expect(calls).toEqual([
			'BEGIN',
			'A',
			'PRAGMA user_version = 1',
			'COMMIT',
			'BEGIN',
			'B',
			'PRAGMA user_version = 2',
			'COMMIT',
		]);

		expect(getVersion()).toBe(2);
	});

	it('применяет только недостающие миграции', async () => {
		const { db, calls } = createFakeDatabase(1);

		await runMigrations(db, ['A', 'B']);

		expect(calls).toEqual(['BEGIN', 'B', 'PRAGMA user_version = 2', 'COMMIT']);
	});

	it('не меняет базу с актуальной версией', async () => {
		const { db, calls } = createFakeDatabase(2);

		await runMigrations(db, ['A', 'B']);

		expect(calls).toEqual([]);
	});
});
