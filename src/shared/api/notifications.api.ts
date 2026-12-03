import { Platform } from 'react-native';

import { i18n } from '@/shared/i18n';

type NotificationsModule = typeof import('expo-notifications');

/** Содержимое уведомления. */
export interface INotificationContent {
	title: string;
	body: string;
}

const channelId = 'payments';

let notificationsModule: NotificationsModule | null | undefined;
let channelReady: Promise<unknown> = Promise.resolve();

// Подключение отложено и защищено: сборка без нативного модуля не должна падать при запуске.
// Обработчик и канал задаются при первой загрузке: без обработчика уведомление не видно при открытом приложении,
// без канала на Android 13+ не появится системный запрос разрешения.
function loadModule(): NotificationsModule | null {
	if (notificationsModule !== undefined) return notificationsModule;

	try {
		if (Platform.OS === 'web') {
			notificationsModule = null;

			return null;
		}

		// eslint-disable-next-line @typescript-eslint/no-require-imports
		const loaded = require('expo-notifications') as NotificationsModule;

		loaded.setNotificationHandler({
			handleNotification: async () => ({
				shouldShowBanner: true,
				shouldShowList: true,
				shouldPlaySound: false,
				shouldSetBadge: false,
			}),
		});

		if (Platform.OS === 'android') {
			channelReady = loaded
				.setNotificationChannelAsync(channelId, {
					name: i18n.t('notifications.channel'),
					importance: loaded.AndroidImportance.DEFAULT,
				})
				.catch(() => undefined);
		}

		notificationsModule = loaded;
	} catch {
		notificationsModule = null;
	}

	return notificationsModule;
}

function requireModule(): NotificationsModule {
	const notifications = loadModule();

	if (!notifications) throw new Error('Модуль уведомлений недоступен в этой сборке');

	return notifications;
}

/** Сообщает, есть ли в запущенной сборке модуль уведомлений. */
export function isNotificationsAvailable(): boolean {
	return loadModule() !== null;
}

/** Сообщает, выдано ли разрешение на уведомления, не показывая запрос. */
export async function getNotificationAccess(): Promise<boolean> {
	const notifications = requireModule();
	await channelReady;

	return (await notifications.getPermissionsAsync()).granted;
}

/** Просит разрешение на уведомления, если оно ещё не выдано; возвращает, выдано ли оно. */
export async function requestNotificationAccess(): Promise<boolean> {
	const notifications = requireModule();
	await channelReady;

	if ((await notifications.getPermissionsAsync()).granted) return true;

	return (await notifications.requestPermissionsAsync()).granted;
}

/** Ставит уведомление на указанный момент и возвращает его идентификатор. */
export async function scheduleAt(content: INotificationContent, date: Date): Promise<string> {
	const notifications = requireModule();
	await channelReady;

	return notifications.scheduleNotificationAsync({
		content,
		trigger: { type: notifications.SchedulableTriggerInputTypes.DATE, date, channelId },
	});
}

/** Отменяет все запланированные уведомления приложения. */
export async function cancelAll(): Promise<void> {
	await requireModule().cancelAllScheduledNotificationsAsync();
}

/** Показывает уведомление через секунду. */
export async function showNow(content: INotificationContent): Promise<void> {
	const notifications = requireModule();
	await channelReady;

	await notifications.scheduleNotificationAsync({
		content,
		trigger: { type: notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 1, channelId },
	});
}
