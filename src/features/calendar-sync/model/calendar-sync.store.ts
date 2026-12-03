import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { safeStorage } from '@/shared/lib/safe-storage';

import type { IEventLink } from '../lib/calendar-sync.utils';

interface ICalendarSyncState {
	/** Выбранный календарь; `null`, пока не выбран. */
	calendarId: string | null;
	calendarTitle: string | null;
	/** Связи «платёж → событие» по идентификатору платежа. */
	events: Record<string, IEventLink>;
}

interface ICalendarSyncActions {
	setCalendar: (id: string, title: string) => void;
	linkEvent: (paymentId: string, link: IEventLink) => void;
	unlinkEvent: (paymentId: string) => void;
	clearEvents: () => void;
}

export const initialCalendarSyncState: ICalendarSyncState = {
	calendarId: null,
	calendarTitle: null,
	events: {},
};

function isEventLink(value: unknown): value is IEventLink {
	const link = value as Partial<IEventLink> | null;

	return typeof link?.eventId === 'string' && typeof link.signature === 'string';
}

function readEvents(value: unknown): Record<string, IEventLink> {
	if (typeof value !== 'object' || value === null || Array.isArray(value)) return {};

	return Object.fromEntries(Object.entries(value).filter(([, link]) => isEventLink(link)));
}

export const useCalendarSyncStore = create<ICalendarSyncState & ICalendarSyncActions>()(
	persist(
		(set) => ({
			...initialCalendarSyncState,

			setCalendar: (id, title) => set({ calendarId: id, calendarTitle: title }),

			linkEvent: (paymentId, link) => set((state) => ({ events: { ...state.events, [paymentId]: link } })),

			unlinkEvent: (paymentId) =>
				set((state) => {
					const { [paymentId]: _removed, ...rest } = state.events;

					return { events: rest };
				}),

			clearEvents: () => set({ events: {} }),
		}),
		{
			name: 'calendar-sync',
			version: 1,
			storage: createJSONStorage(() => safeStorage),
			partialize: (state) => ({
				calendarId: state.calendarId,
				calendarTitle: state.calendarTitle,
				events: state.events,
			}),
			merge: (persisted, current) => {
				const saved = persisted as Partial<ICalendarSyncState> | undefined;
				const hasCalendar = typeof saved?.calendarId === 'string' && typeof saved.calendarTitle === 'string';

				return {
					...current,
					calendarId: hasCalendar ? saved.calendarId! : null,
					calendarTitle: hasCalendar ? saved.calendarTitle! : null,
					events: readEvents(saved?.events),
				};
			},
		}
	)
);

/** Ждёт, пока сохранённые связи будут прочитаны. */
export function waitForCalendarSyncHydration(): Promise<void> {
	const { persist: api } = useCalendarSyncStore;

	if (api.hasHydrated()) return Promise.resolve();

	return new Promise((resolve) => {
		const stop = api.onFinishHydration(() => {
			stop();
			resolve();
		});
	});
}
