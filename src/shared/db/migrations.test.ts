import { type MigratableDatabase, runMigrations } from './migrations';

it('применяет по порядку только новые миграции, каждую вместе с её номером', async () => {
	const log: string[] = [];

	const database = {
		getFirstAsync: () => Promise.resolve({ user_version: 1 }),
		execAsync: async (sql: string) => {
			log.push(sql);
		},
		withTransactionAsync: async (task: () => Promise<void>) => {
			log.push('BEGIN');
			await task();
			log.push('COMMIT');
		},
	} as MigratableDatabase;

	await runMigrations(database, ['первая', 'вторая', 'третья']);

	expect(log).toEqual([
		'BEGIN',
		'вторая',
		'PRAGMA user_version = 2',
		'COMMIT',
		'BEGIN',
		'третья',
		'PRAGMA user_version = 3',
		'COMMIT',
	]);
});
