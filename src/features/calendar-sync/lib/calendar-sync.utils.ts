import type { Payment } from '@/entities/payment';
import type { ICalendarEventDetails, IWritableCalendar } from '@/shared/api/calendar.api';
import { formatMoney } from '@/shared/i18n';

const MINUTES_PER_DAY = 24 * 60;

/** Событие, созданное для платежа. */
export interface IEventLink {
	eventId: string;
	/** Подпись платежа на момент записи события, см. `getEventSignature`. */
	signature: string;
}

/** Собирает подпись из полей, которые попадают в событие: если она изменилась, событие пора обновить. */
export function getEventSignature(payment: Payment): string {
	const { name, amount, currency, due, remindDays, note } = payment;

	return JSON.stringify([name, amount, currency, due, remindDays, note]);
}

/** Строит событие на весь день срока; такие события календарь хранит по UTC. */
export function buildEventDetails(payment: Payment): ICalendarEventDetails {
	const [year, month, day] = payment.due.split('-').map(Number);
	const amount = formatMoney(payment.amount, payment.currency);

	return {
		title: payment.name,
		notes: payment.note ? `${amount}\n${payment.note}` : amount,
		startDate: new Date(Date.UTC(year, month - 1, day)),
		endDate: new Date(Date.UTC(year, month - 1, day + 1)),
		allDay: true,
		timeZone: 'UTC',
		alarms: [{ relativeOffset: -payment.remindDays * MINUTES_PER_DAY }],
	};
}

/** Выбирает календарь: сохранённый, иначе основной календарь аккаунта, иначе первый доступный. */
export function resolveCalendar(savedId: string | null, calendars: IWritableCalendar[]): IWritableCalendar | null {
	return (
		calendars.find((item) => item.id === savedId) ??
		calendars.find((item) => item.isPrimary && !item.isLocalAccount) ??
		calendars[0] ??
		null
	);
}

/** Считает платежи, для которых создано событие. */
export function countLinkedPayments(payments: Payment[], events: Record<string, IEventLink>): number {
	return payments.filter((payment) => events[payment.id]).length;
}
