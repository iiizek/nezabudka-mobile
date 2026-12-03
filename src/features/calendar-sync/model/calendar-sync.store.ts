import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { createSafeStorage } from '@/shared/lib/persist.utils';

import type { IEventLink } from '../lib/calendar-sync.utils';

interface ICalendarSyncState {
	/** Календарь для новых событий; `null`, пока не выбран. */
	calendarId: string | null;
	calendarTitle: string | null;
	/** Событие каждого платежа по идентификатору платежа. */
	events: Record<string, IEventLink>;
}

interface ICalendarSyncActions {
	setCalendar: (id: string, title: string) => void;
	linkEvent: (paymentId: string, link: IEventLink) => void;
	unlinkEvent: (paymentId: string) => void;
}

export const useCalendarSyncStore = create<ICalendarSyncState & ICalendarSyncActions>()(
	persist(
		(set) => ({
			calendarId: null,
			calendarTitle: null,
			events: {},

			setCalendar: (id, title) => set({ calendarId: id, calendarTitle: title }),

			linkEvent: (paymentId, link) => set((state) => ({ events: { ...state.events, [paymentId]: link } })),

			unlinkEvent: (paymentId) =>
				set((state) => {
					const { [paymentId]: _removed, ...rest } = state.events;

					return { events: rest };
				}),
		}),
		{
			name: 'calendar-sync',
			version: 1,
			storage: createSafeStorage<ICalendarSyncState>(),
			partialize: ({ calendarId, calendarTitle, events }) => ({ calendarId, calendarTitle, events }),
		}
	)
);
