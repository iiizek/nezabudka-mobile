import { type Currency, parseDay, type Payment } from '@/entities/payment';

const NOTIFICATION_HOUR = 10;

/** Уведомление, которое нужно поставить: момент, платёж и данные для текста. */
export interface IPlannedNotification {
	paymentId: string;
	fireAt: Date;
	title: string;
	/** За сколько дней до срока срабатывает уведомление. */
	daysLeft: number;
	amount: number;
	currency: Currency;
}

/** Возвращает 10:00 по времени телефона в день «срок минус дни напоминания». */
export function getFireTime(due: string, remindDays: number): Date {
	const day = parseDay(due);

	return new Date(day.getFullYear(), day.getMonth(), day.getDate() - remindDays, NOTIFICATION_HOUR);
}

/** Отбирает платежи, у которых момент уведомления ещё не наступил, по одному уведомлению на платёж. */
export function planNotifications(payments: Payment[], now: Date): IPlannedNotification[] {
	return payments.flatMap((payment) => {
		const fireAt = getFireTime(payment.due, payment.remindDays);

		if (fireAt.getTime() <= now.getTime()) return [];

		return [
			{
				paymentId: payment.id,
				fireAt,
				title: payment.name,
				daysLeft: payment.remindDays,
				amount: payment.amount,
				currency: payment.currency,
			},
		];
	});
}

/** Выбирает ключ текста уведомления: «сегодня» при нуле дней, иначе «через N дней». */
export function getBodyKey(daysLeft: number): 'notifications.dueToday' | 'notifications.dueIn' {
	return daysLeft === 0 ? 'notifications.dueToday' : 'notifications.dueIn';
}
