import { usePaymentStore } from '@/entities/payment';
import { useSettingsStore } from '@/entities/settings';
import { cancelAll, getNotificationAccess, isNotificationsAvailable, scheduleAt } from '@/shared/api/notifications.api';
import { formatMoney, i18n } from '@/shared/i18n';

import { getBodyKey, planNotifications } from '../lib/payment-notifications.utils';
import { enqueueNotificationTask } from './payment-notifications.queue';

// Набор пересоздаётся целиком: уведомлений немного, а связи «платёж, уведомление» пришлось бы хранить и чинить.
async function rebuild() {
	if (!isNotificationsAvailable()) return;

	try {
		await cancelAll();

		if (!useSettingsStore.getState().notificationsEnabled) return;

		if (!(await getNotificationAccess())) return;

		const planned = planNotifications(usePaymentStore.getState().payments, new Date());

		for (const item of planned) {
			try {
				const body = i18n.t(getBodyKey(item.daysLeft), {
					count: item.daysLeft,
					amount: formatMoney(item.amount, item.currency),
				});

				await scheduleAt({ title: item.title, body }, item.fireAt);
			} catch (error) {
				console.warn('Не удалось поставить уведомление', error);
			}
		}
	} catch (error) {
		// Следующее изменение платежей или перезапуск пересоздаст набор.
		console.warn('Не удалось пересоздать уведомления', error);
	}
}

function requestRebuild() {
	void enqueueNotificationTask(rebuild);
}

let stopWatching: (() => void) | null = null;

/** Следит за платежами, флагом и языком и держит уведомления в согласии с ними; повторный вызов ничего не делает. */
export function startPaymentNotifications() {
	if (stopWatching) return;

	const unsubscribePayments = usePaymentStore.subscribe((state, prev) => {
		if (state.payments !== prev.payments) requestRebuild();
	});

	const unsubscribeSettings = useSettingsStore.subscribe((state, prev) => {
		if (state.notificationsEnabled !== prev.notificationsEnabled) requestRebuild();
	});

	i18n.on('languageChanged', requestRebuild);

	stopWatching = () => {
		unsubscribePayments();
		unsubscribeSettings();
		i18n.off('languageChanged', requestRebuild);
	};

	requestRebuild();
}

/** Снимает подписки; нужна тестам, приложение её не вызывает. */
export function stopPaymentNotifications() {
	stopWatching?.();
	stopWatching = null;
}
