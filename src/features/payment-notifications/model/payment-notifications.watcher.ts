import { usePaymentStore } from '@/entities/payment';
import { useSettingsStore } from '@/entities/settings';
import { cancelAll, hasNotificationAccess, isNotificationsAvailable, scheduleAt } from '@/shared/api/notifications.api';
import { i18n } from '@/shared/i18n';
import { createTaskQueue } from '@/shared/lib/task-queue';

import { formatReminder, planNotifications } from '../lib/payment-notifications.utils';

// Без очереди два быстрых изменения запланировали бы одни и те же уведомления дважды.
const enqueue = createTaskQueue();

/** Планирует все уведомления заново: их немного, и это проще, чем помнить, какое относится к какому платежу. */
async function rescheduleAll() {
	await cancelAll();

	if (!useSettingsStore.getState().notificationsEnabled || !(await hasNotificationAccess())) return;

	for (const { payment, fireAt } of planNotifications(usePaymentStore.getState().payments, new Date())) {
		try {
			await scheduleAt({ title: payment.name, body: formatReminder(payment) }, fireAt);
		} catch (error) {
			console.warn('Не удалось запланировать уведомление', error);
		}
	}
}

function reschedule() {
	enqueue(rescheduleAll).catch((error) => console.warn('Не удалось обновить уведомления', error));
}

/** Планирует уведомления при запуске и при смене платежей, переключателя или языка; возвращает функцию остановки. */
export function startPaymentNotifications() {
	if (!isNotificationsAvailable()) return;

	reschedule();

	const stopPayments = usePaymentStore.subscribe((state, prev) => {
		if (state.payments !== prev.payments) reschedule();
	});

	const stopSettings = useSettingsStore.subscribe((state, prev) => {
		if (state.notificationsEnabled !== prev.notificationsEnabled) reschedule();
	});

	i18n.on('languageChanged', reschedule);

	return () => {
		stopPayments();
		stopSettings();
		i18n.off('languageChanged', reschedule);
	};
}
