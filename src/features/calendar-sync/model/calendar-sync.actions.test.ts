import { type Payment, usePaymentStore } from '@/entities/payment';
import {
	createEvent,
	deleteEvent,
	type IWritableCalendar,
	listWritableCalendars,
	requestCalendarAccess,
	updateEvent,
} from '@/shared/api/calendar.api';

import { getEventSignature } from '../lib/calendar-sync.utils';
import { addAllEvents, removeAllEvents, startCalendarSync } from './calendar-sync.actions';
import { useCalendarSyncStore } from './calendar-sync.store';

jest.mock('@/shared/api/calendar.api', () => ({
	isCalendarAvailable: () => true,
	requestCalendarAccess: jest.fn(),
	listWritableCalendars: jest.fn(),
	createEvent: jest.fn(),
	updateEvent: jest.fn(),
	deleteEvent: jest.fn(),
}));

const mockAccess = jest.mocked(requestCalendarAccess);
const mockList = jest.mocked(listWritableCalendars);
const mockCreate = jest.mocked(createEvent);
const mockUpdate = jest.mocked(updateEvent);
const mockDelete = jest.mocked(deleteEvent);

const google: IWritableCalendar = {
	id: 'google',
	title: 'ivan@gmail.com',
	accountName: 'ivan@gmail.com',
	isPrimary: true,
	isLocalAccount: false,
};

const phone: IWritableCalendar = { ...google, id: 'phone', title: 'Телефон', isLocalAccount: true };

const rent: Payment = {
	id: 'rent',
	name: 'Аренда',
	amount: 85000,
	currency: 'RUB',
	due: '2026-12-22',
	repeat: 'month',
	remindDays: 3,
	note: '',
};

const tax: Payment = { ...rent, id: 'tax', name: 'Налог', repeat: 'once' };
const today = new Date(2026, 11, 20);

const getLinkedIds = () => Object.keys(useCalendarSyncStore.getState().events);

beforeEach(() => {
	jest.resetAllMocks();
	jest.spyOn(console, 'warn').mockImplementation();
	mockAccess.mockResolvedValue(true);
	mockList.mockResolvedValue([phone, google]);
	mockCreate.mockResolvedValue('event');
	mockUpdate.mockResolvedValue('ok');
	usePaymentStore.setState({ ...usePaymentStore.getInitialState(), payments: [rent, tax] });
	useCalendarSyncStore.setState(useCalendarSyncStore.getInitialState());
});

describe('добавление событий', () => {
	it('создаёт события всем платежам в основном календаре и запоминает его', async () => {
		expect(await addAllEvents()).toEqual({ kind: 'added', added: 2, failed: 0 });

		expect(mockCreate.mock.calls).toEqual([
			['google', expect.objectContaining({ title: 'Аренда' })],
			['google', expect.objectContaining({ title: 'Налог' })],
		]);

		expect(useCalendarSyncStore.getState()).toMatchObject({
			calendarId: 'google',
			events: { rent: { eventId: 'event', signature: getEventSignature(rent) } },
		});
	});

	it('двойное нажатие не создаёт события дважды', async () => {
		const results = await Promise.all([addAllEvents(), addAllEvents()]);

		expect(results).toEqual([{ kind: 'added', added: 2, failed: 0 }, { kind: 'allLinked' }]);
		expect(mockCreate).toHaveBeenCalledTimes(2);
	});

	it('использует календарь, выбранный в настройках', async () => {
		useCalendarSyncStore.getState().setCalendar('phone', 'Телефон');

		await addAllEvents();

		expect(mockCreate).toHaveBeenCalledWith('phone', expect.anything());
	});

	it('ошибка с одним платежом не мешает остальным', async () => {
		mockCreate.mockRejectedValueOnce(new Error('сбой'));

		expect(await addAllEvents()).toEqual({ kind: 'added', added: 1, failed: 1 });
		expect(getLinkedIds()).toEqual(['tax']);
	});

	it('без доступа или без календарей ничего не создаёт', async () => {
		mockList.mockResolvedValue([]);
		expect(await addAllEvents()).toEqual({ kind: 'noCalendars' });

		mockAccess.mockResolvedValue(false);
		expect(await addAllEvents()).toEqual({ kind: 'denied' });

		expect(mockCreate).not.toHaveBeenCalled();
	});
});

describe('удаление событий', () => {
	it('забывает только те события, которые удалось удалить', async () => {
		await addAllEvents();
		mockDelete.mockRejectedValueOnce(new Error('сбой'));

		expect(await removeAllEvents()).toEqual({ kind: 'removed', removed: 1, failed: 1 });
		expect(getLinkedIds()).toEqual(['rent']);
	});
});

describe('события после изменения платежей', () => {
	let stop: ReturnType<typeof startCalendarSync>;

	const waitForCalendar = () => new Promise<void>((resolve) => setImmediate(resolve));

	beforeEach(async () => {
		await addAllEvents();
		stop = startCalendarSync();
		await waitForCalendar();
	});

	afterEach(() => stop?.());

	it('при запуске не трогает события, если платежи не менялись', () => {
		expect(mockUpdate).not.toHaveBeenCalled();
		expect(mockDelete).not.toHaveBeenCalled();
	});

	it('оплата переносит событие на новый срок, а отмена возвращает обратно', async () => {
		const entryId = usePaymentStore.getState().markPaid('rent', today)!;
		await waitForCalendar();
		usePaymentStore.getState().undoPaid(entryId);
		await waitForCalendar();

		expect(mockUpdate.mock.calls.map(([, { startDate }]) => startDate)).toEqual([
			new Date('2027-01-22T00:00:00Z'),
			new Date('2026-12-22T00:00:00Z'),
		]);
	});

	it('оплата разового платежа удаляет событие, и отмена его не возвращает', async () => {
		const entryId = usePaymentStore.getState().markPaid('tax', today)!;
		await waitForCalendar();
		usePaymentStore.getState().undoPaid(entryId);
		await waitForCalendar();

		expect(mockDelete).toHaveBeenCalledTimes(1);
		expect(getLinkedIds()).toEqual(['rent']);
	});

	it('неудавшееся изменение повторяется при следующем', async () => {
		mockUpdate.mockRejectedValueOnce(new Error('нет доступа'));
		usePaymentStore.getState().markPaid('rent', today);
		await waitForCalendar();

		usePaymentStore.getState().deletePayment('tax');
		await waitForCalendar();

		expect(mockUpdate).toHaveBeenCalledTimes(2);
		expect(useCalendarSyncStore.getState().events.rent.signature).toContain('2027-01-22');
	});

	it('неудавшееся удаление повторяется после перезапуска', async () => {
		mockDelete.mockRejectedValueOnce(new Error('нет доступа'));
		usePaymentStore.getState().deletePayment('rent');
		await waitForCalendar();
		expect(getLinkedIds()).toEqual(['rent', 'tax']);

		stop?.();
		stop = startCalendarSync();
		await waitForCalendar();

		expect(getLinkedIds()).toEqual(['tax']);
	});

	it('забывает событие, которое пользователь сам удалил из календаря', async () => {
		mockUpdate.mockResolvedValue('missing');

		usePaymentStore.getState().markPaid('rent', today);
		await waitForCalendar();

		expect(getLinkedIds()).toEqual(['tax']);
	});
});
