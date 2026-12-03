import { CloudError, isCloudConfigured, withTimeout } from './firebase.api';

const keys = [
	'EXPO_PUBLIC_FIREBASE_API_KEY',
	'EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN',
	'EXPO_PUBLIC_FIREBASE_PROJECT_ID',
	'EXPO_PUBLIC_FIREBASE_APP_ID',
] as const;

const saved = Object.fromEntries(keys.map((key) => [key, process.env[key]]));

afterEach(() => {
	for (const key of keys) {
		if (saved[key] === undefined) delete process.env[key];
		else process.env[key] = saved[key];
	}

	jest.useRealTimers();
});

describe('isCloudConfigured', () => {
	it('возвращает false без ключей', () => {
		for (const key of keys) delete process.env[key];

		expect(isCloudConfigured()).toBe(false);
	});

	it('возвращает false, если не хватает одного ключа', () => {
		for (const key of keys) process.env[key] = 'x';

		process.env.EXPO_PUBLIC_FIREBASE_APP_ID = '  ';

		expect(isCloudConfigured()).toBe(false);
	});

	it('возвращает true, когда заданы все ключи', () => {
		for (const key of keys) process.env[key] = 'x';

		expect(isCloudConfigured()).toBe(true);
	});
});

describe('withTimeout', () => {
	it('отклоняет зависшее обещание через 15 секунд с кодом cloud/timeout', async () => {
		jest.useFakeTimers();
		const result = withTimeout(new Promise<void>(() => {}));
		const assertion = expect(result).rejects.toMatchObject({ code: 'cloud/timeout' });

		jest.advanceTimersByTime(15_000);

		await assertion;
		await expect(result).rejects.toBeInstanceOf(CloudError);
	});

	it('возвращает результат, если обещание успело', async () => {
		await expect(withTimeout(Promise.resolve(5))).resolves.toBe(5);
	});
});
