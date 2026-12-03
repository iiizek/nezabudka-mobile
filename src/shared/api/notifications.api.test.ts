const mockGetPermissions = jest.fn();
const mockRequestPermissions = jest.fn();
const mockSchedule = jest.fn();
const mockCancelAll = jest.fn();
const mockSetChannel = jest.fn();
const mockSetHandler = jest.fn();

const mockModule = {
	getPermissionsAsync: (...args: unknown[]) => mockGetPermissions(...args),
	requestPermissionsAsync: (...args: unknown[]) => mockRequestPermissions(...args),
	scheduleNotificationAsync: (...args: unknown[]) => mockSchedule(...args),
	cancelAllScheduledNotificationsAsync: (...args: unknown[]) => mockCancelAll(...args),
	setNotificationChannelAsync: (...args: unknown[]) => mockSetChannel(...args),
	setNotificationHandler: (...args: unknown[]) => mockSetHandler(...args),
	AndroidImportance: { DEFAULT: 5 },
	SchedulableTriggerInputTypes: { DATE: 'date', TIME_INTERVAL: 'timeInterval' },
};

type Api = typeof import('./notifications.api');

/** Загружает модуль заново, чтобы кэш ленивого подключения не переходил между тестами. */
function loadApi(options: { os?: string; broken?: boolean } = {}): Api {
	let api!: Api;

	jest.isolateModules(() => {
		jest.doMock('react-native', () => ({ Platform: { OS: options.os ?? 'android' } }));
		jest.doMock('@/shared/i18n', () => ({ i18n: { t: (key: string) => key } }));

		if (options.broken) {
			jest.doMock('expo-notifications', () => {
				throw new Error('нет нативного модуля');
			});
		} else {
			jest.doMock('expo-notifications', () => mockModule);
		}

		// eslint-disable-next-line @typescript-eslint/no-require-imports
		api = require('./notifications.api') as Api;
	});

	return api;
}

beforeEach(() => {
	jest.clearAllMocks();
	mockGetPermissions.mockResolvedValue({ granted: true });
	mockRequestPermissions.mockResolvedValue({ granted: true });
	mockSchedule.mockResolvedValue('id-1');
	mockSetChannel.mockResolvedValue(null);
});

describe('notifications.api', () => {
	it('считает модуль недоступным на вебе и не загружает его', () => {
		const api = loadApi({ os: 'web' });

		expect(api.isNotificationsAvailable()).toBe(false);
		expect(mockSetHandler).not.toHaveBeenCalled();
	});

	it('не падает, если модуль не загрузился, и отказывается работать при вызове', async () => {
		const api = loadApi({ broken: true });

		expect(api.isNotificationsAvailable()).toBe(false);
		await expect(api.cancelAll()).rejects.toThrow();
	});

	it('при первом обращении задаёт обработчик показа и канал Android', () => {
		const api = loadApi();

		expect(api.isNotificationsAvailable()).toBe(true);
		expect(mockSetHandler).toHaveBeenCalledTimes(1);
		expect(mockSetChannel).toHaveBeenCalledWith('payments', expect.objectContaining({ importance: 5 }));
	});

	it('не запрашивает доступ повторно, если он уже выдан', async () => {
		const api = loadApi();

		expect(await api.requestNotificationAccess()).toBe(true);
		expect(mockRequestPermissions).not.toHaveBeenCalled();
	});

	it('запрашивает доступ, если он не выдан, и возвращает ответ пользователя', async () => {
		mockGetPermissions.mockResolvedValue({ granted: false });
		mockRequestPermissions.mockResolvedValue({ granted: false });
		const api = loadApi();

		expect(await api.getNotificationAccess()).toBe(false);
		expect(mockRequestPermissions).not.toHaveBeenCalled();
		expect(await api.requestNotificationAccess()).toBe(false);
		expect(mockRequestPermissions).toHaveBeenCalledTimes(1);
	});

	it('передаёт дату и канал при постановке уведомления', async () => {
		const api = loadApi();
		const date = new Date(2026, 11, 19, 10);

		const id = await api.scheduleAt({ title: 'Аренда', body: 'Срок' }, date);

		expect(id).toBe('id-1');

		expect(mockSchedule).toHaveBeenCalledWith({
			content: { title: 'Аренда', body: 'Срок' },
			trigger: { type: 'date', date, channelId: 'payments' },
		});
	});

	it('показывает пробное уведомление через секунду', async () => {
		const api = loadApi();

		await api.showNow({ title: 'Тест', body: 'Работает' });

		expect(mockSchedule).toHaveBeenCalledWith({
			content: { title: 'Тест', body: 'Работает' },
			trigger: { type: 'timeInterval', seconds: 1, channelId: 'payments' },
		});
	});

	it('отменяет все уведомления через модуль', async () => {
		const api = loadApi();

		await api.cancelAll();

		expect(mockCancelAll).toHaveBeenCalledTimes(1);
	});
});
