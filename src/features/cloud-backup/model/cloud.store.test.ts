import { type ICloudUser, isCloudConfigured, readBackupDocument, watchCloudUser } from '@/shared/api/firebase.api';

import { startCloudSession, useCloudStore } from './cloud.store';

jest.mock('@/shared/api/firebase.api', () => ({
	isCloudConfigured: jest.fn(() => true),
	watchCloudUser: jest.fn(),
	readBackupDocument: jest.fn(),
}));

const mockConfigured = jest.mocked(isCloudConfigured);
const mockWatch = jest.mocked(watchCloudUser);
const mockRead = jest.mocked(readBackupDocument);

const ivan: ICloudUser = { uid: 'u1', email: 'ivan@mail.ru' };
const savedAt = new Date(2026, 10, 24);

let changeUser: (user: ICloudUser | null) => void;

const waitForCloud = () => new Promise<void>((resolve) => setImmediate(resolve));

beforeEach(() => {
	mockConfigured.mockReturnValue(true);
	mockRead.mockReset().mockResolvedValue({ savedAt, data: { payments: [{}, {}, {}] } });

	mockWatch.mockReset().mockImplementation((onChange) => {
		changeUser = onChange;

		return jest.fn();
	});

	useCloudStore.setState(useCloudStore.getInitialState());
});

describe('аккаунт в облаке', () => {
	it('без ключей Firebase приложение к нему не обращается', () => {
		mockConfigured.mockReturnValue(false);

		startCloudSession();

		expect(mockWatch).not.toHaveBeenCalled();
	});

	it('после входа показывает, когда сохранена копия и сколько в ней платежей', async () => {
		startCloudSession();

		changeUser(ivan);
		await waitForCloud();

		expect(useCloudStore.getState()).toMatchObject({
			status: 'signedIn',
			...ivan,
			backup: { state: 'ready', savedAt, paymentCount: 3 },
		});
	});

	it('без связи остаётся в аккаунте и сообщает, что копию не прочитать', async () => {
		mockRead.mockRejectedValue({ code: 'cloud/timeout' });
		startCloudSession();

		changeUser(ivan);
		await waitForCloud();

		expect(useCloudStore.getState()).toMatchObject({ status: 'signedIn', backup: { state: 'offline' } });
	});

	it('не показывает копию пользователя, который вышел, пока она читалась', async () => {
		startCloudSession();

		changeUser(ivan);
		changeUser(null);
		await waitForCloud();

		expect(useCloudStore.getState()).toMatchObject({ status: 'guest', uid: null, backup: { state: 'unknown' } });
	});
});
