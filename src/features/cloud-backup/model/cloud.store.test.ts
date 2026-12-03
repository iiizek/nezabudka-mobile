import { isCloudConfigured, readBackupDocument, watchCloudUser } from '@/shared/api/firebase.api';

import { initialCloudState, startCloudSession, stopCloudSession, useCloudStore } from './cloud.store';

jest.mock('@/shared/api/firebase.api', () => ({
	isCloudConfigured: jest.fn(),
	watchCloudUser: jest.fn(),
	readBackupDocument: jest.fn(),
}));

const mockConfigured = jest.mocked(isCloudConfigured);
const mockWatch = jest.mocked(watchCloudUser);
const mockRead = jest.mocked(readBackupDocument);

let emit: (user: { uid: string; email: string } | null) => void;
const flush = () => new Promise<void>((resolve) => setImmediate(resolve));

beforeEach(() => {
	stopCloudSession();
	useCloudStore.setState({ ...initialCloudState, status: 'checking' });
	mockConfigured.mockReturnValue(true);
	mockWatch.mockReset();

	mockWatch.mockImplementation((callback) => {
		emit = callback;

		return jest.fn();
	});

	mockRead.mockReset();
	mockRead.mockResolvedValue(null);
});

describe('startCloudSession', () => {
	it('без ключей не обращается к SDK и оставляет статус unconfigured', () => {
		mockConfigured.mockReturnValue(false);
		useCloudStore.setState({ status: 'unconfigured' });

		startCloudSession();

		expect(mockWatch).not.toHaveBeenCalled();
		expect(useCloudStore.getState().status).toBe('unconfigured');
	});

	it('переводит вход в signedIn и читает сведения о копии', async () => {
		const savedAt = new Date(2026, 10, 24, 14, 32);
		mockRead.mockResolvedValue({ savedAt, data: { payments: [{}, {}, {}] } });
		startCloudSession();

		emit({ uid: 'u1', email: 'a@b.ru' });
		await flush();

		expect(useCloudStore.getState()).toMatchObject({
			status: 'signedIn',
			uid: 'u1',
			email: 'a@b.ru',
			backup: { state: 'ready', savedAt, paymentCount: 3 },
		});

		expect(mockRead).toHaveBeenCalledWith('u1');
	});

	it('показывает none, если копии нет', async () => {
		startCloudSession();

		emit({ uid: 'u1', email: 'a@b.ru' });
		await flush();

		expect(useCloudStore.getState().backup).toEqual({ state: 'none' });
	});

	it('показывает offline, если чтение не удалось', async () => {
		mockRead.mockRejectedValue({ code: 'cloud/timeout' });
		startCloudSession();

		emit({ uid: 'u1', email: 'a@b.ru' });
		await flush();

		expect(useCloudStore.getState()).toMatchObject({ status: 'signedIn', backup: { state: 'offline' } });
	});

	it('выход возвращает гостя и очищает сведения о копии', async () => {
		mockRead.mockResolvedValue({ savedAt: null, data: { payments: [] } });
		startCloudSession();
		emit({ uid: 'u1', email: 'a@b.ru' });
		await flush();

		emit(null);

		expect(useCloudStore.getState()).toMatchObject({
			status: 'guest',
			uid: null,
			email: null,
			backup: { state: 'unknown' },
		});
	});

	it('не создаёт вторую подписку при повторном вызове', () => {
		startCloudSession();
		startCloudSession();

		expect(mockWatch).toHaveBeenCalledTimes(1);
	});
});
