import { usePaymentStore } from '@/entities/payment';
import {
	createEvent,
	deleteEvent,
	isCalendarAvailable,
	type IWritableCalendar,
	listWritableCalendars,
	requestCalendarAccess,
	updateEvent,
} from '@/shared/api/calendar.api';
import { createTaskQueue } from '@/shared/lib/task-queue';

import { buildEventDetails, getEventSignature, resolveCalendar } from '../lib/calendar-sync.utils';
import { useCalendarSyncStore } from './calendar-sync.store';

type AddAllResult =
	{ kind: 'empty' | 'allLinked' | 'denied' | 'noCalendars' } | { kind: 'added'; added: number; failed: number };

type RemoveAllResult = { kind: 'denied' } | { kind: 'removed'; removed: number; failed: number };

type LoadCalendarsResult =
	{ kind: 'denied' } | { kind: 'ok'; calendars: IWritableCalendar[]; selectedId: string | null };

// Кнопки в настройках и слежение за платежами меняют одни и те же события, поэтому работают по очереди.
const enqueue = createTaskQueue();

/** Создаёт события всем платежам, у которых события ещё нет. */
export function addAllEvents(): Promise<AddAllResult> {
	return enqueue(async () => {
		const { payments } = usePaymentStore.getState();
		const { calendarId, events, setCalendar, linkEvent } = useCalendarSyncStore.getState();
		const pending = payments.filter((payment) => !events[payment.id]);

		if (payments.length === 0) return { kind: 'empty' };

		if (pending.length === 0) return { kind: 'allLinked' };

		if (!(await requestCalendarAccess())) return { kind: 'denied' };

		const calendar = resolveCalendar(calendarId, await listWritableCalendars());

		if (!calendar) return { kind: 'noCalendars' };

		setCalendar(calendar.id, calendar.title);

		let added = 0;
		let failed = 0;

		for (const payment of pending) {
			try {
				const eventId = await createEvent(calendar.id, buildEventDetails(payment));
				linkEvent(payment.id, { eventId, signature: getEventSignature(payment) });
				added += 1;
			} catch (error) {
				console.warn('Не удалось создать событие календаря', error);
				failed += 1;
			}
		}

		return { kind: 'added', added, failed };
	});
}

/** Удаляет из календаря все события приложения. */
export function removeAllEvents(): Promise<RemoveAllResult> {
	return enqueue(async () => {
		const { events, unlinkEvent } = useCalendarSyncStore.getState();

		if (!(await requestCalendarAccess())) return { kind: 'denied' };

		let removed = 0;
		let failed = 0;

		for (const [paymentId, { eventId }] of Object.entries(events)) {
			try {
				await deleteEvent(eventId);
				unlinkEvent(paymentId);
				removed += 1;
			} catch (error) {
				console.warn('Не удалось удалить событие календаря', error);
				failed += 1;
			}
		}

		return { kind: 'removed', removed, failed };
	});
}

/** Читает календари телефона и отмечает тот, в который попадут новые события. */
export async function loadCalendars(): Promise<LoadCalendarsResult> {
	if (!(await requestCalendarAccess())) return { kind: 'denied' };

	const calendars = await listWritableCalendars();
	const selected = resolveCalendar(useCalendarSyncStore.getState().calendarId, calendars);

	return { kind: 'ok', calendars, selectedId: selected?.id ?? null };
}

async function updateEvents() {
	const { payments } = usePaymentStore.getState();
	const { events, linkEvent, unlinkEvent } = useCalendarSyncStore.getState();

	for (const [paymentId, { eventId, signature }] of Object.entries(events)) {
		const payment = payments.find((item) => item.id === paymentId);

		try {
			if (!payment) {
				await deleteEvent(eventId);
				unlinkEvent(paymentId);
			} else if (getEventSignature(payment) !== signature) {
				const result = await updateEvent(eventId, buildEventDetails(payment));

				if (result === 'missing') unlinkEvent(paymentId);
				else linkEvent(paymentId, { eventId, signature: getEventSignature(payment) });
			}
		} catch (error) {
			// Событие остаётся в сторе, и следующая проверка попробует снова.
			console.warn('Не удалось обновить событие календаря', error);
		}
	}
}

/** Обновляет события при запуске и после каждого изменения платежей; возвращает функцию остановки. */
export function startCalendarSync() {
	if (!isCalendarAvailable()) return;

	void enqueue(updateEvents);

	return usePaymentStore.subscribe((state, prev) => {
		if (state.payments !== prev.payments) void enqueue(updateEvents);
	});
}
