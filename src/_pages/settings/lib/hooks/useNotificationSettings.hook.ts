import { useRef, useState } from 'react';
import { Alert } from 'react-native';

import { disableNotifications, enableNotifications, sendTestNotification } from '@/features/payment-notifications';
import { i18n } from '@/shared/i18n';

export type NotificationOperation = 'toggle' | 'test';

function showDenied() {
	Alert.alert(i18n.t('notifications.deniedTitle'), i18n.t('notifications.deniedMessage'));
}

function showUnavailable() {
	Alert.alert(i18n.t('notifications.unavailableTitle'), i18n.t('notifications.unavailableMessage'));
}

/** Запускает операции острова «Уведомления» и показывает сообщения об отказе и недоступности. */
export function useNotificationSettings() {
	const running = useRef(false);
	const [operation, setOperation] = useState<NotificationOperation | null>(null);

	async function run(kind: NotificationOperation, action: () => Promise<void>) {
		// Состояние обновляется после рендера, поэтому второе нажатие ловит флаг в ref.
		if (running.current) return;

		running.current = true;
		setOperation(kind);

		try {
			await action();
		} catch (error) {
			console.warn('Операция с уведомлениями не удалась', error);
			Alert.alert(i18n.t('notifications.errorTitle'), i18n.t('notifications.errorMessage'));
		} finally {
			running.current = false;
			setOperation(null);
		}
	}

	const toggle = (enabled: boolean) => {
		if (!enabled) {
			disableNotifications();

			return;
		}

		void run('toggle', async () => {
			const result = await enableNotifications();

			if (result === 'denied') showDenied();
			else if (result === 'unavailable') showUnavailable();
		});
	};

	const sendTest = () =>
		run('test', async () => {
			const result = await sendTestNotification();

			if (result === 'denied') showDenied();
			else if (result === 'unavailable') showUnavailable();
		});

	return { operation, toggle, sendTest };
}
