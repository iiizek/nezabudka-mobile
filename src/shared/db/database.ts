import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

import { runMigrations } from './migrations';

const DATABASE_NAME = 'nezabudka.db';

let opening: Promise<SQLiteDatabase> | null = null;

async function open(): Promise<SQLiteDatabase> {
	const db = await openDatabaseAsync(DATABASE_NAME);
	await runMigrations(db);

	return db;
}

/** Открывает базу приложения один раз и применяет недостающие миграции; после ошибки следующий вызов пробует снова. */
export function openDatabase(): Promise<SQLiteDatabase> {
	opening ??= open().catch((error: unknown) => {
		opening = null;

		throw error;
	});

	return opening;
}
