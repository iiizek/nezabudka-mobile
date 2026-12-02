import type { SQLiteDatabase } from 'expo-sqlite';

export type MigratableDatabase = Pick<SQLiteDatabase, 'execAsync' | 'getFirstAsync' | 'withTransactionAsync'>;

/** Миграции по порядку: индекс плюс один равен версии схемы. Применённые миграции не правят, а добавляют новые. */
export const migrations: readonly string[] = [
	`CREATE TABLE payments (
		id TEXT PRIMARY KEY NOT NULL,
		name TEXT NOT NULL,
		amount REAL NOT NULL,
		currency TEXT NOT NULL,
		due TEXT NOT NULL,
		repeat TEXT NOT NULL,
		remind_days INTEGER NOT NULL,
		note TEXT NOT NULL,
		archived INTEGER NOT NULL
	);
	CREATE TABLE payment_history (
		id TEXT PRIMARY KEY NOT NULL,
		payment_id TEXT NOT NULL,
		paid_on TEXT NOT NULL,
		amount REAL NOT NULL,
		currency TEXT NOT NULL,
		previous_due TEXT NOT NULL
	);`,
	`CREATE TABLE cbr_rates (
		code TEXT PRIMARY KEY NOT NULL,
		value REAL NOT NULL,
		previous REAL NOT NULL,
		rate_date TEXT NOT NULL
	);`,
];

/** Применяет недостающие миграции по порядку, каждую вместе с обновлением `user_version`. */
export async function runMigrations(db: MigratableDatabase, list: readonly string[] = migrations) {
	const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
	const current = row?.user_version ?? 0;

	for (let version = current; version < list.length; version += 1) {
		await db.withTransactionAsync(async () => {
			await db.execAsync(list[version]);
			await db.execAsync(`PRAGMA user_version = ${version + 1}`);
		});
	}
}
