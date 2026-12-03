import { usePaymentStore } from '@/entities/payment';
import {
	createEvent,
	deleteEvent,
	isCalendarAvailable,
	type IWritableCalendar,
	listWritableCalendars,
	requestCalendarAccess,
} from '@/shared/api/calendar.api';
import { formatMoney } from '@/shared/i18n';

import { buildEventDetails, getEventSignature, resolveCalendar } from '../lib/calendar-sync.utils';
import { enqueueCalendarTask } from './calendar-sync.queue';
import { useCalendarSyncStore } from './calendar-sync.store';

export type AddAllResult =
	| { kind: 'unavailable' | 'denied' | 'noCalendars' | 'empty' | 'allLinked' }
	| { kind: 'added'; added: number; failed: number };

export type RemoveAllResult =
	{ kind: 'unavailable' | 'denied' | 'empty' } | { kind: 'removed'; removed: number; failed: number };

export type LoadCalendarsResult =
	{ kind: 'unavailable' | 'denied' } | { kind: 'ok'; calendars: IWritableCalendar[]; selectedId: string | null };

/** Создаёт события активным платежам без события в выбранном календаре, а без выбора — в календаре по умолчанию. */
export function addAllEvents(): Promise<AddAllResult> {
	return enqueueCalendarTask(async () => {
		if (!isCalendarAvailable()) return { kind: 'unavailable' };

		const { payments } = usePaymentStore.getState();

		if (payments.length === 0) return { kind: 'empty' };

		const { events } = useCalendarSyncStore.getState();
		const pending = payments.filter((payment) => !events[payment.id]);

		if (pending.length === 0) return { kind: 'allLinked' };

		if (!(await requestCalendarAccess())) return { kind: 'denied' };

		const calendar = resolveCalendar(useCalendarSyncStore.getState().calendarId, await listWritableCalendars());

		if (!calendar) return { kind: 'noCalendars' };

		useCalendarSyncStore.getState().setCalendar(calendar.id, calendar.title);

		let added = 0;
		let failed = 0;

		for (const { id } of pending) {
			// Платёж мог измениться или пропасть, пока создавались прошлые события.
			const payment = usePaymentStore.getState().payments.find((item) => item.id === id);

			if (!payment) continue;

			try {
				const eventId = await createEvent(calendar.id, buildEventDetails(payment, formatMoney));
				useCalendarSyncStore.getState().linkEvent(id, { eventId, signature: getEventSignature(payment) });
				added += 1;
			} catch (error) {
				console.warn('Не удалось создать событие календаря', error);
				failed += 1;
			}
		}

		return { kind: 'added', added, failed };
	});
}

/** Удаляет все события приложения из календаря и стирает связи; уже отсутствующее событие не считается ошибкой. */
export function removeAllEvents(): Promise<RemoveAllResult> {
	return enqueueCalendarTask(async () => {
		if (!isCalendarAvailable()) return { kind: 'unavailable' };

		const links = Object.entries(useCalendarSyncStore.getState().events);

		if (links.length === 0) return { kind: 'empty' };

		if (!(await requestCalendarAccess())) return { kind: 'denied' };

		let removed = 0;
		let failed = 0;

		for (const [paymentId, link] of links) {
			try {
				await deleteEvent(link.eventId);
				useCalendarSyncStore.getState().unlinkEvent(paymentId);
				removed += 1;
			} catch (error) {
				console.warn('Не удалось удалить событие календаря', error);
				failed += 1;
			}
		}

		return { kind: 'removed', removed, failed };
	});
}

/** Читает календари телефона, доступные для записи, и отмечает тот, что будет использован. */
export function loadCalendars(): Promise<LoadCalendarsResult> {
	return enqueueCalendarTask(async () => {
		if (!isCalendarAvailable()) return { kind: 'unavailable' };

		if (!(await requestCalendarAccess())) return { kind: 'denied' };

		const calendars = await listWritableCalendars();
		const selected = resolveCalendar(useCalendarSyncStore.getState().calendarId, calendars);

		return { kind: 'ok', calendars, selectedId: selected?.id ?? null };
	});
}

/** Запоминает календарь для новых событий; созданные раньше остаются на месте. */
export function chooseCalendar(calendar: Pick<IWritableCalendar, 'id' | 'title'>) {
	useCalendarSyncStore.getState().setCalendar(calendar.id, calendar.title);
}
