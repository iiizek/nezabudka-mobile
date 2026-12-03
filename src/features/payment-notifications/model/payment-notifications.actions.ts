import { useSettingsStore } from '@/entities/settings';
import { isNotificationsAvailable, requestNotificationAccess, showNow } from '@/shared/api/notifications.api';
import { i18n } from '@/shared/i18n';

export type EnableNotificationsResult = 'enabled' | 'denied' | 'unavailable';
export type SendTestNotificationResult = 'sent' | 'denied' | 'unavailable';

/** Включает уведомления после выдачи разрешения; набор ставит слежение по смене флага. */
export async function enableNotifications(): Promise<EnableNotificationsResult> {
	if (!isNotificationsAvailable()) return 'unavailable';

	if (!(await requestNotificationAccess())) return 'denied';

	useSettingsStore.getState().setNotificationsEnabled(true);

	return 'enabled';
}

/** Выключает уведомления; запланированные отменяет слежение по смене флага. */
export function disableNotifications() {
	useSettingsStore.getState().setNotificationsEnabled(false);
}

/** Показывает пробное уведомление, не трогая флаг и уведомления платежей. */
export async function sendTestNotification(): Promise<SendTestNotificationResult> {
	if (!isNotificationsAvailable()) return 'unavailable';

	if (!(await requestNotificationAccess())) return 'denied';

	await showNow({ title: i18n.t('notifications.testTitle'), body: i18n.t('notifications.testBody') });

	return 'sent';
}
