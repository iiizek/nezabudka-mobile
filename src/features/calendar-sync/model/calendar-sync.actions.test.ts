import { initialPaymentState, type Payment, usePaymentStore } from '@/entities/payment';
import {
	createEvent,
	deleteEvent,
	isCalendarAvailable,
	type IWritableCalendar,
	listWritableCalendars,
	requestCalendarAccess,
} from '@/shared/api/calendar.api';

import { getEventSignature } from '../lib/calendar-sync.utils';
import { addAllEvents, chooseCalendar, loadCalendars, removeAllEvents } from './calendar-sync.actions';
import { initialCalendarSyncState, useCalendarSyncStore } from './calendar-sync.store';

jest.mock('@react-native-async-storage/async-storage', () =>
	jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

jest.mock('@/shared/api/calendar.api', () => ({
	isCalendarAvailable: jest.fn(),
	requestCalendarAccess: jest.fn(),
	listWritableCalendars: jest.fn(),
	createEvent: jest.fn(),
	updateEvent: jest.fn(),
	deleteEvent: jest.fn(),
}));

const mockAvailable = jest.mocked(isCalendarAvailable);
const mockAccess = jest.mocked(requestCalendarAccess);
const mockList = jest.mocked(listWritableCalendars);
const mockCreate = jest.mocked(createEvent);
const mockDelete = jest.mocked(deleteEvent);

const google: IWritableCalendar = {
	id: 'google',
	title: 'anton@gmail.com',
	accountName: 'anton@gmail.com',
	isPrimary: true,
	isLocalAccount: false,
};

const local: IWritableCalendar = { ...google, id: 'local', title: 'Телефон', isPrimary: false, isLocalAccount: true };

function payment(id: string, overrides: Partial<Payment> = {}): Payment {
	return {
		id,
		name: `Платёж ${id}`,
		amount: 1000,
		currency: 'RUB',
		due: '2026-12-22',
		repeat: 'month',
		remindDays: 3,
		note: '',
		...overrides,
	};
}

beforeEach(() => {
	usePaymentStore.setState(initialPaymentState);
	useCalendarSyncStore.setState(initialCalendarSyncState);
	mockAvailable.mockReturnValue(true);
	mockAccess.mockReset();
	mockAccess.mockResolvedValue(true);
	mockList.mockReset();
	mockList.mockResolvedValue([local, google]);
	mockCreate.mockReset();
	let counter = 0;
	mockCreate.mockImplementation(async () => `event-${++counter}`);
	mockDelete.mockReset();
	mockDelete.mockResolvedValue(undefined);
});

describe('addAllEvents', () => {
	it('создаёт события платежам без связи в календаре по умолчанию и запоминает его', async () => {
		usePaymentStore.setState({ payments: [payment('a'), payment('b')], archived: [payment('old')] });

		const result = await addAllEvents();

		expect(result).toEqual({ kind: 'added', added: 2, failed: 0 });
		expect(mockCreate).toHaveBeenCalledTimes(2);
		expect(mockCreate).toHaveBeenCalledWith('google', expect.objectContaining({ title: 'Платёж a', allDay: true }));

		expect(useCalendarSyncStore.getState()).toMatchObject({
			calendarId: 'google',
			calendarTitle: 'anton@gmail.com',
		});

		expect(Object.keys(useCalendarSyncStore.getState().events)).toEqual(['a', 'b']);
		expect(useCalendarSyncStore.getState().events.a.signature).toBe(getEventSignature(payment('a')));
	});

	it('не создаёт дубликаты при повторном нажатии и добавляет только новый платёж', async () => {
		usePaymentStore.setState({ payments: [payment('a')] });
		await addAllEvents();
		mockCreate.mockClear();

		expect(await addAllEvents()).toEqual({ kind: 'allLinked' });
		expect(mockCreate).not.toHaveBeenCalled();

		usePaymentStore.setState({ payments: [payment('a'), payment('b')] });
		expect(await addAllEvents()).toEqual({ kind: 'added', added: 1, failed: 0 });
		expect(mockCreate).toHaveBeenCalledTimes(1);
	});

	it('без платежей ничего не создаёт и не просит доступ', async () => {
		expect(await addAllEvents()).toEqual({ kind: 'empty' });
		expect(mockAccess).not.toHaveBeenCalled();
	});

	it('при отказе в доступе не меняет связи', async () => {
		usePaymentStore.setState({ payments: [payment('a')] });
		mockAccess.mockResolvedValue(false);

		expect(await addAllEvents()).toEqual({ kind: 'denied' });
		expect(mockCreate).not.toHaveBeenCalled();
		expect(useCalendarSyncStore.getState().events).toEqual({});
	});

	it('без календарей для записи ничего не создаёт и не выбирает календарь', async () => {
		usePaymentStore.setState({ payments: [payment('a')] });
		mockList.mockResolvedValue([]);

		expect(await addAllEvents()).toEqual({ kind: 'noCalendars' });
		expect(useCalendarSyncStore.getState()).toMatchObject({ calendarId: null, events: {} });
	});

	it('при недоступном модуле ничего не делает', async () => {
		usePaymentStore.setState({ payments: [payment('a')] });
		mockAvailable.mockReturnValue(false);

		expect(await addAllEvents()).toEqual({ kind: 'unavailable' });
		expect(mockAccess).not.toHaveBeenCalled();
	});

	it('сбой одного платежа сохраняет остальные события', async () => {
		usePaymentStore.setState({ payments: [payment('a'), payment('b'), payment('c')] });
		mockCreate.mockReset();
		mockCreate.mockResolvedValueOnce('e1').mockRejectedValueOnce(new Error('boom')).mockResolvedValueOnce('e3');
		jest.spyOn(console, 'warn').mockImplementation(() => undefined);

		expect(await addAllEvents()).toEqual({ kind: 'added', added: 2, failed: 1 });
		expect(Object.keys(useCalendarSyncStore.getState().events)).toEqual(['a', 'c']);
	});

	it('заменяет пропавший сохранённый календарь календарём по умолчанию', async () => {
		useCalendarSyncStore.getState().setCalendar('gone', 'Старый');
		usePaymentStore.setState({ payments: [payment('a')] });

		await addAllEvents();

		expect(mockCreate).toHaveBeenCalledWith('google', expect.anything());
		expect(useCalendarSyncStore.getState().calendarId).toBe('google');
	});

	it('использует выбранный пользователем календарь', async () => {
		chooseCalendar({ id: 'local', title: 'Телефон' });
		usePaymentStore.setState({ payments: [payment('a')] });

		await addAllEvents();

		expect(mockCreate).toHaveBeenCalledWith('local', expect.anything());
	});
});

describe('removeAllEvents', () => {
	it('удаляет все события, чистит связи и терпит уже отсутствующее событие', async () => {
		useCalendarSyncStore.getState().linkEvent('a', { eventId: 'e1', signature: 's' });
		useCalendarSyncStore.getState().linkEvent('b', { eventId: 'e2', signature: 's' });

		expect(await removeAllEvents()).toEqual({ kind: 'removed', removed: 2, failed: 0 });
		expect(mockDelete).toHaveBeenCalledWith('e1');
		expect(mockDelete).toHaveBeenCalledWith('e2');
		expect(useCalendarSyncStore.getState().events).toEqual({});
	});

	it('оставляет связь, если удалить событие не удалось', async () => {
		useCalendarSyncStore.getState().linkEvent('a', { eventId: 'e1', signature: 's' });
		mockDelete.mockRejectedValue(new Error('boom'));
		jest.spyOn(console, 'warn').mockImplementation(() => undefined);

		expect(await removeAllEvents()).toEqual({ kind: 'removed', removed: 0, failed: 1 });
		expect(Object.keys(useCalendarSyncStore.getState().events)).toEqual(['a']);
	});

	it('без связей сообщает, что убирать нечего', async () => {
		expect(await removeAllEvents()).toEqual({ kind: 'empty' });
		expect(mockAccess).not.toHaveBeenCalled();
	});

	it('при отказе в доступе оставляет связи', async () => {
		useCalendarSyncStore.getState().linkEvent('a', { eventId: 'e1', signature: 's' });
		mockAccess.mockResolvedValue(false);

		expect(await removeAllEvents()).toEqual({ kind: 'denied' });
		expect(mockDelete).not.toHaveBeenCalled();
		expect(Object.keys(useCalendarSyncStore.getState().events)).toEqual(['a']);
	});
});

describe('loadCalendars', () => {
	it('возвращает календари и тот, что будет использован', async () => {
		const result = await loadCalendars();

		expect(result).toEqual({ kind: 'ok', calendars: [local, google], selectedId: 'google' });
	});

	it('при отказе в доступе возвращает denied', async () => {
		mockAccess.mockResolvedValue(false);

		expect(await loadCalendars()).toEqual({ kind: 'denied' });
		expect(mockList).not.toHaveBeenCalled();
	});
});
