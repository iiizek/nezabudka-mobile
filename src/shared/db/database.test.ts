import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

import { openDatabase } from './database';
import { runMigrations } from './migrations';

jest.mock('expo-sqlite', () => ({ openDatabaseAsync: jest.fn() }));
jest.mock('./migrations', () => ({ runMigrations: jest.fn() }));

it('открывает базу и обновляет её схему один раз, даже если она нужна двум экранам сразу', async () => {
	const database = {} as SQLiteDatabase;
	jest.mocked(openDatabaseAsync).mockResolvedValue(database);

	expect(await Promise.all([openDatabase(), openDatabase()])).toEqual([database, database]);

	expect(openDatabaseAsync).toHaveBeenCalledTimes(1);
	expect(runMigrations).toHaveBeenCalledTimes(1);
});
