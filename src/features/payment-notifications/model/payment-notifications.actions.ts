import { useSettingsStore } from '@/entities/settings';
import { requestNotificationAccess, showNow } from '@/shared/api/notifications.api';
import { i18n } from '@/shared/i18n';

/** Просит разрешение и включает уведомления; `false` значит, что пользователь отказал. */
export async function enableNotifications(): Promise<boolean> {
	const granted = await requestNotificationAccess();

	if (granted) useSettingsStore.getState().setNotificationsEnabled(true);

	return granted;
}

/** Показывает пробное уведомление; `false` значит, что пользователь отказал в разрешении. */
export async function sendTestNotification(): Promise<boolean> {
	const granted = await requestNotificationAccess();

	if (granted) {
		await showNow({ title: i18n.t('notifications.testTitle'), body: i18n.t('notifications.testBody') });
	}

	return granted;
}
