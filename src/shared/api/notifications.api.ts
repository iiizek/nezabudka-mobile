import { Platform } from 'react-native';
import {
	AndroidImportance,
	cancelAllScheduledNotificationsAsync,
	getPermissionsAsync,
	requestPermissionsAsync,
	SchedulableTriggerInputTypes,
	scheduleNotificationAsync,
	setNotificationChannelAsync,
	setNotificationHandler,
} from 'expo-notifications';

import { i18n } from '@/shared/i18n';

interface INotificationContent {
	title: string;
	body: string;
}

const CHANNEL_ID = 'payments';

/** Сообщает, есть ли уведомления на этой платформе: в вебе их нет. */
export function isNotificationsAvailable(): boolean {
	return Platform.OS !== 'web';
}

/** Включает показ уведомлений при открытом приложении и создаёт канал, без которого Android их не покажет. */
export async function setupNotifications() {
	if (!isNotificationsAvailable()) return;

	setNotificationHandler({
		handleNotification: () =>
			Promise.resolve({
				shouldShowBanner: true,
				shouldShowList: true,
				shouldPlaySound: false,
				shouldSetBadge: false,
			}),
	});

	await setNotificationChannelAsync(CHANNEL_ID, {
		name: i18n.t('notifications.channel'),
		importance: AndroidImportance.DEFAULT,
	});
}

/** Сообщает, разрешены ли уведомления, не показывая запрос. */
export async function hasNotificationAccess(): Promise<boolean> {
	return (await getPermissionsAsync()).granted;
}

/** Просит разрешение на уведомления; если оно уже выдано, окно не показывается. */
export async function requestNotificationAccess(): Promise<boolean> {
	return (await requestPermissionsAsync()).granted;
}

/** Планирует уведомление на указанный момент. */
export async function scheduleAt(content: INotificationContent, date: Date) {
	await scheduleNotificationAsync({
		content,
		trigger: { type: SchedulableTriggerInputTypes.DATE, date, channelId: CHANNEL_ID },
	});
}

/** Отменяет все запланированные уведомления приложения. */
export async function cancelAll() {
	await cancelAllScheduledNotificationsAsync();
}

/** Показывает уведомление через секунду. */
export async function showNow(content: INotificationContent) {
	await scheduleNotificationAsync({
		content,
		trigger: {
			type: SchedulableTriggerInputTypes.TIME_INTERVAL,
			seconds: 1,
			channelId: CHANNEL_ID,
		},
	});
}
