import type { Payment } from '@/entities/payment';
import type { ICalendarEventDetails, IWritableCalendar } from '@/shared/api/calendar.api';

const MINUTES_PER_DAY = 1440;

/** Связь платежа с событием: идентификатор события и подпись платежа на момент записи. */
export interface IEventLink {
	eventId: string;
	signature: string;
}

export type EventChange = { kind: 'remove' | 'update'; paymentId: string };

/** Строит подпись из полей платежа, которые попадают в событие; по ней видно, что событие устарело. */
export function getEventSignature(payment: Payment): string {
	const { name, amount, currency, due, remindDays, note } = payment;

	return JSON.stringify([name, amount, currency, due, remindDays, note]);
}

/** Строит поля события на весь день срока: начало в полночь UTC, конец в полночь следующего дня. */
export function buildEventDetails(
	payment: Payment,
	formatAmount: (amount: number, currency: string) => string
): ICalendarEventDetails {
	const [year, month, day] = payment.due.split('-').map(Number);
	const amount = formatAmount(payment.amount, payment.currency);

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

/** Выбирает календарь по умолчанию: основной не локальный, иначе первый доступный для записи. */
export function pickDefaultCalendar(calendars: IWritableCalendar[]): IWritableCalendar | null {
	return calendars.find((item) => item.isPrimary && !item.isLocalAccount) ?? calendars[0] ?? null;
}

/** Возвращает сохранённый календарь, если он ещё есть на телефоне, иначе календарь по умолчанию. */
export function resolveCalendar(savedId: string | null, calendars: IWritableCalendar[]): IWritableCalendar | null {
	return calendars.find((item) => item.id === savedId) ?? pickDefaultCalendar(calendars);
}

/**
 * Решает, что сделать с событиями при смене списка платежей. Платёж, которого нет в `next` и не было в `prev`,
 * не считается удалённым: так пустой стор при запуске не стирает события.
 */
export function planEventChanges(prev: Payment[], next: Payment[], events: Record<string, IEventLink>): EventChange[] {
	const prevIds = new Set(prev.map((payment) => payment.id));
	const nextById = new Map(next.map((payment) => [payment.id, payment]));
	const changes: EventChange[] = [];

	for (const [paymentId, link] of Object.entries(events)) {
		const payment = nextById.get(paymentId);

		if (payment) {
			if (getEventSignature(payment) !== link.signature) changes.push({ kind: 'update', paymentId });
		} else if (prevIds.has(paymentId)) {
			changes.push({ kind: 'remove', paymentId });
		}
	}

	return changes;
}

/** Считает активные платежи и те из них, у которых есть событие. */
export function countCalendarEvents(payments: Payment[], events: Record<string, IEventLink>) {
	return { linked: payments.filter((payment) => events[payment.id]).length, total: payments.length };
}
