import { parseDay, type Payment } from '@/entities/payment';
import { formatMoney, i18n } from '@/shared/i18n';

const NOTIFICATION_HOUR = 10;

function getFireTime({ due, remindDays }: Payment): Date {
	const day = parseDay(due);

	return new Date(day.getFullYear(), day.getMonth(), day.getDate() - remindDays, NOTIFICATION_HOUR);
}

/** Отбирает платежи, о которых ещё не поздно напомнить, и время напоминания: 10:00 за `remindDays` дней до срока. */
export function planNotifications(payments: Payment[], now: Date) {
	return payments.map((payment) => ({ payment, fireAt: getFireTime(payment) })).filter(({ fireAt }) => fireAt > now);
}

/** Собирает текст напоминания: через сколько дней срок и какая сумма. */
export function formatReminder({ remindDays, amount, currency }: Payment): string {
	return i18n.t(remindDays === 0 ? 'notifications.dueToday' : 'notifications.dueIn', {
		count: remindDays,
		amount: formatMoney(amount, currency),
	});
}
