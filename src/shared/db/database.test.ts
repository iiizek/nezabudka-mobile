const mockOpenDatabaseAsync = jest.fn();
const mockRunMigrations = jest.fn();

jest.mock('expo-sqlite', () => ({ openDatabaseAsync: (...args: unknown[]) => mockOpenDatabaseAsync(...args) }));
jest.mock('./migrations', () => ({ runMigrations: (...args: unknown[]) => mockRunMigrations(...args) }));

function loadModule(): typeof import('./database') {
	let loaded: typeof import('./database') | undefined;

	jest.isolateModules(() => {
		loaded = jest.requireActual('./database');
	});

	if (!loaded) throw new Error('Модуль не загружен');

	return loaded;
}

describe('openDatabase', () => {
	beforeEach(() => {
		mockOpenDatabaseAsync.mockReset().mockResolvedValue({ name: 'db' });
		mockRunMigrations.mockReset().mockResolvedValue(undefined);
	});

	it('открывает файл один раз при нескольких вызовах', async () => {
		const { openDatabase } = loadModule();

		const [first, second] = await Promise.all([openDatabase(), openDatabase()]);

		expect(first).toBe(second);
		expect(mockOpenDatabaseAsync).toHaveBeenCalledTimes(1);
		expect(mockRunMigrations).toHaveBeenCalledTimes(1);
	});

	it('после ошибки открытия пробует снова', async () => {
		const { openDatabase } = loadModule();
		mockOpenDatabaseAsync.mockRejectedValueOnce(new Error('нет доступа'));

		await expect(openDatabase()).rejects.toThrow('нет доступа');
		await expect(openDatabase()).resolves.toEqual({ name: 'db' });
		expect(mockOpenDatabaseAsync).toHaveBeenCalledTimes(2);
	});
});
