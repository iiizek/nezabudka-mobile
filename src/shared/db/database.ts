import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

import { runMigrations } from './migrations';

const DATABASE_NAME = 'nezabudka.db';

/** Открывает базу приложения и применяет недостающие миграции. */
export async function openDatabase(): Promise<SQLiteDatabase> {
	const db = await openDatabaseAsync(DATABASE_NAME);
	await runMigrations(db);
	return db;
}
