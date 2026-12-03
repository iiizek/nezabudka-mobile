import { initialSettingsState, useSettingsStore } from '@/entities/settings';
import { isNotificationsAvailable, requestNotificationAccess, showNow } from '@/shared/api/notifications.api';

import { disableNotifications, enableNotifications, sendTestNotification } from './payment-notifications.actions';

jest.mock('@react-native-async-storage/async-storage', () =>
	jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

jest.mock('@/shared/api/notifications.api', () => ({
	isNotificationsAvailable: jest.fn(),
	getNotificationAccess: jest.fn(),
	requestNotificationAccess: jest.fn(),
	scheduleAt: jest.fn(),
	cancelAll: jest.fn(),
	showNow: jest.fn(),
}));

const mockAvailable = jest.mocked(isNotificationsAvailable);
const mockAccess = jest.mocked(requestNotificationAccess);
const mockShowNow = jest.mocked(showNow);

beforeEach(() => {
	useSettingsStore.setState(initialSettingsState);
	mockAvailable.mockReturnValue(true);
	mockAccess.mockReset();
	mockAccess.mockResolvedValue(true);
	mockShowNow.mockReset();
	mockShowNow.mockResolvedValue(undefined);
});

describe('enableNotifications', () => {
	it('при выданном разрешении включает флаг', async () => {
		expect(await enableNotifications()).toBe('enabled');
		expect(useSettingsStore.getState().notificationsEnabled).toBe(true);
	});

	it('при отказе оставляет флаг выключенным', async () => {
		mockAccess.mockResolvedValue(false);

		expect(await enableNotifications()).toBe('denied');
		expect(useSettingsStore.getState().notificationsEnabled).toBe(false);
	});

	it('при недоступном модуле не меняет флаг и не просит разрешение', async () => {
		mockAvailable.mockReturnValue(false);

		expect(await enableNotifications()).toBe('unavailable');
		expect(useSettingsStore.getState().notificationsEnabled).toBe(false);
		expect(mockAccess).not.toHaveBeenCalled();
	});
});

describe('disableNotifications', () => {
	it('сбрасывает флаг', () => {
		useSettingsStore.setState({ notificationsEnabled: true });

		disableNotifications();

		expect(useSettingsStore.getState().notificationsEnabled).toBe(false);
	});
});

describe('sendTestNotification', () => {
	it('показывает пробное уведомление и не меняет флаг', async () => {
		expect(await sendTestNotification()).toBe('sent');
		expect(mockAccess).toHaveBeenCalledTimes(1);
		expect(mockShowNow).toHaveBeenCalledTimes(1);
		expect(useSettingsStore.getState().notificationsEnabled).toBe(false);
	});

	it('при отказе в разрешении ничего не показывает', async () => {
		mockAccess.mockResolvedValue(false);

		expect(await sendTestNotification()).toBe('denied');
		expect(mockShowNow).not.toHaveBeenCalled();
	});

	it('при недоступном модуле возвращает unavailable', async () => {
		mockAvailable.mockReturnValue(false);

		expect(await sendTestNotification()).toBe('unavailable');
		expect(mockShowNow).not.toHaveBeenCalled();
	});
});
