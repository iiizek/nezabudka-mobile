import { Alert } from 'react-native';

import { enableNotifications, sendTestNotification } from '@/features/payment-notifications';
import { useSettingsStore } from '@/entities/settings';
import { i18n } from '@/shared/i18n';
import { useOperation } from '@/shared/lib/useOperation.hook';

function showDenied() {
	Alert.alert(i18n.t('notifications.deniedTitle'), i18n.t('notifications.deniedMessage'));
}

function showError(error: unknown) {
	console.warn('Операция с уведомлениями не удалась', error);
	Alert.alert(i18n.t('notifications.errorTitle'), i18n.t('notifications.errorMessage'));
}

/** Переключает уведомления и отправляет тестовое; при отказе в разрешении показывает, что делать. */
export function useNotificationSettings() {
	const { operation, run } = useOperation<'enable' | 'test'>();

	const enable = () =>
		run('enable', async () => {
			if (!(await enableNotifications())) showDenied();
		}).catch(showError);

	const toggle = (enabled: boolean) => {
		if (enabled) void enable();
		else useSettingsStore.getState().setNotificationsEnabled(false);
	};

	const sendTest = () =>
		run('test', async () => {
			if (!(await sendTestNotification())) showDenied();
		}).catch(showError);

	return { operation, toggle, sendTest };
}
