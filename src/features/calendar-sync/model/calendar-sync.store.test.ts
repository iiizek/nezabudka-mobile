import AsyncStorage from '@react-native-async-storage/async-storage';

import { initialCalendarSyncState, useCalendarSyncStore } from './calendar-sync.store';

jest.mock('@react-native-async-storage/async-storage', () =>
	jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

const link = { eventId: 'e1', signature: 's1' };

beforeEach(async () => {
	await AsyncStorage.clear();
	useCalendarSyncStore.setState(initialCalendarSyncState);
});

describe('calendar-sync store', () => {
	it('по умолчанию календаря и связей нет', () => {
		expect(useCalendarSyncStore.getState()).toMatchObject({ calendarId: null, calendarTitle: null, events: {} });
	});

	it('linkEvent и unlinkEvent добавляют и стирают связь', () => {
		useCalendarSyncStore.getState().linkEvent('p1', link);
		useCalendarSyncStore.getState().linkEvent('p2', link);
		useCalendarSyncStore.getState().unlinkEvent('p1');

		expect(Object.keys(useCalendarSyncStore.getState().events)).toEqual(['p2']);
	});

	it('clearEvents стирает все связи, но оставляет календарь', () => {
		useCalendarSyncStore.getState().setCalendar('c1', 'Основной');
		useCalendarSyncStore.getState().linkEvent('p1', link);

		useCalendarSyncStore.getState().clearEvents();

		expect(useCalendarSyncStore.getState()).toMatchObject({ calendarId: 'c1', events: {} });
	});

	it('сохраняет календарь и связи между запусками', async () => {
		useCalendarSyncStore.getState().setCalendar('c1', 'Основной');
		useCalendarSyncStore.getState().linkEvent('p1', link);

		await useCalendarSyncStore.persist.rehydrate();

		expect(useCalendarSyncStore.getState()).toMatchObject({
			calendarId: 'c1',
			calendarTitle: 'Основной',
			events: { p1: link },
		});
	});

	it('повреждённые данные читаются как пустое состояние', async () => {
		await AsyncStorage.setItem(
			'calendar-sync',
			JSON.stringify({ state: { calendarId: 5, events: { p1: 'bad', p2: { eventId: 1 } } }, version: 1 })
		);

		await useCalendarSyncStore.persist.rehydrate();

		expect(useCalendarSyncStore.getState()).toMatchObject({ calendarId: null, calendarTitle: null, events: {} });
	});

	it('сохранённые связи с неверной формой отбрасываются по одной', async () => {
		await AsyncStorage.setItem(
			'calendar-sync',
			JSON.stringify({ state: { events: { p1: link, p2: { eventId: 1 } } }, version: 1 })
		);

		await useCalendarSyncStore.persist.rehydrate();

		expect(useCalendarSyncStore.getState().events).toEqual({ p1: link });
	});
});
