import { initialPaymentState, type Payment, usePaymentStore } from '@/entities/payment';
import { deleteEvent, isCalendarAvailable, updateEvent } from '@/shared/api/calendar.api';

import { getEventSignature } from '../lib/calendar-sync.utils';
import { enqueueCalendarTask } from './calendar-sync.queue';
import { startCalendarSync, stopCalendarSync } from './calendar-sync.reconcile';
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
const mockUpdate = jest.mocked(updateEvent);
const mockDelete = jest.mocked(deleteEvent);

const monthly: Payment = {
	id: 'p1',
	name: 'Аренда офиса',
	amount: 85000,
	currency: 'RUB',
	due: '2026-12-22',
	repeat: 'month',
	remindDays: 3,
	note: '',
};

const once: Payment = { ...monthly, id: 'p2', name: 'Налог', repeat: 'once' };

/** Дожидается завершения всех поставленных в очередь задач слежения. */
const settle = async () => {
	await new Promise<void>((resolve) => setImmediate(resolve));
	await enqueueCalendarTask(async () => undefined);
};

function link(payment: Payment, eventId: string) {
	useCalendarSyncStore.getState().linkEvent(payment.id, { eventId, signature: getEventSignature(payment) });
}

async function start() {
	startCalendarSync();
	await settle();
}

beforeEach(async () => {
	jest.restoreAllMocks();
	stopCalendarSync();
	usePaymentStore.setState(initialPaymentState);
	useCalendarSyncStore.setState(initialCalendarSyncState);
	mockAvailable.mockReturnValue(true);
	mockUpdate.mockReset();
	mockUpdate.mockResolvedValue('ok');
	mockDelete.mockReset();
	mockDelete.mockResolvedValue(undefined);
	jest.spyOn(console, 'warn').mockImplementation(() => undefined);
});

afterAll(() => stopCalendarSync());

describe('слежение за платежами', () => {
	it('оплата повторяющегося платежа переносит событие, отмена возвращает', async () => {
		usePaymentStore.setState({ payments: [monthly] });
		link(monthly, 'e1');
		await start();

		const entryId = usePaymentStore.getState().markPaid('p1', new Date(2026, 11, 20));
		await settle();

		expect(mockUpdate).toHaveBeenLastCalledWith(
			'e1',
			expect.objectContaining({ startDate: new Date('2027-01-22T00:00:00.000Z') })
		);

		expect(useCalendarSyncStore.getState().events.p1.signature).toContain('2027-01-22');

		usePaymentStore.getState().undoPaid(entryId!);
		await settle();

		expect(mockUpdate).toHaveBeenLastCalledWith(
			'e1',
			expect.objectContaining({ startDate: new Date('2026-12-22T00:00:00.000Z') })
		);

		expect(useCalendarSyncStore.getState().events.p1.signature).toContain('2026-12-22');
	});

	it('оплата разового платежа убирает событие, а отмена оплаты его не возвращает', async () => {
		usePaymentStore.setState({ payments: [once] });
		link(once, 'e2');
		await start();

		const entryId = usePaymentStore.getState().markPaid('p2', new Date(2026, 11, 20));
		await settle();

		expect(mockDelete).toHaveBeenCalledWith('e2');
		expect(useCalendarSyncStore.getState().events).toEqual({});

		usePaymentStore.getState().undoPaid(entryId!);
		await settle();

		expect(mockUpdate).not.toHaveBeenCalled();
		expect(useCalendarSyncStore.getState().events).toEqual({});
	});

	it('правка платежа обновляет событие', async () => {
		usePaymentStore.setState({ payments: [monthly] });
		link(monthly, 'e1');
		await start();

		const { id: _id, ...values } = monthly;
		usePaymentStore.getState().updatePayment('p1', { ...values, due: '2026-12-25', remindDays: 7 });
		await settle();

		expect(mockUpdate).toHaveBeenCalledWith(
			'e1',
			expect.objectContaining({ alarms: [{ relativeOffset: -10080 }] })
		);
	});

	it('правка платежа без связи не обращается к календарю', async () => {
		usePaymentStore.setState({ payments: [monthly] });
		await start();

		usePaymentStore.getState().deletePayment('p1');
		await settle();

		expect(mockUpdate).not.toHaveBeenCalled();
		expect(mockDelete).not.toHaveBeenCalled();
	});

	it('удаление платежа убирает событие и связь', async () => {
		usePaymentStore.setState({ payments: [monthly] });
		link(monthly, 'e1');
		await start();

		usePaymentStore.getState().deletePayment('p1');
		await settle();

		expect(mockDelete).toHaveBeenCalledWith('e1');
		expect(useCalendarSyncStore.getState().events).toEqual({});
	});

	it('замена данных убирает событие пропавшего платежа и обновляет изменённый', async () => {
		usePaymentStore.setState({ payments: [monthly, once] });
		link(monthly, 'e1');
		link(once, 'e2');
		await start();

		usePaymentStore.getState().restoreSnapshot({
			payments: [{ ...monthly, due: '2027-02-01' }],
			archived: [],
			history: [],
		});

		await settle();

		expect(mockDelete).toHaveBeenCalledWith('e2');
		expect(mockUpdate).toHaveBeenCalledWith('e1', expect.anything());
		expect(Object.keys(useCalendarSyncStore.getState().events)).toEqual(['p1']);
	});

	it('загрузка списка из базы при запуске ничего не удаляет', async () => {
		link(monthly, 'e1');
		await start();

		usePaymentStore.setState({ payments: [monthly] });
		await settle();

		expect(mockDelete).not.toHaveBeenCalled();
		expect(mockUpdate).not.toHaveBeenCalled();
		expect(useCalendarSyncStore.getState().events.p1.eventId).toBe('e1');
	});

	it('пустой список при запуске и сбой чтения базы не удаляют события', async () => {
		link(monthly, 'e1');
		await start();

		expect(mockDelete).not.toHaveBeenCalled();
		expect(useCalendarSyncStore.getState().events.p1.eventId).toBe('e1');
	});

	it('ошибка календаря не роняет слежение, связь остаётся и обновление повторяется', async () => {
		usePaymentStore.setState({ payments: [monthly] });
		link(monthly, 'e1');
		await start();
		mockUpdate.mockRejectedValueOnce(new Error('нет доступа'));

		usePaymentStore.getState().markPaid('p1', new Date(2026, 11, 20));
		await settle();
		expect(useCalendarSyncStore.getState().events.p1.signature).toContain('2026-12-22');

		const { id: _id, ...values } = usePaymentStore.getState().payments[0];
		usePaymentStore.getState().updatePayment('p1', { ...values, note: 'заметка' });
		await settle();

		expect(useCalendarSyncStore.getState().events.p1.signature).toContain('2027-01-22');
		expect(useCalendarSyncStore.getState().events.p1.signature).toContain('заметка');
	});

	it('повторяет неудавшееся удаление при следующем изменении платежей', async () => {
		usePaymentStore.setState({ payments: [monthly, once] });
		link(monthly, 'e1');
		await start();
		mockDelete.mockRejectedValueOnce(new Error('нет доступа'));

		usePaymentStore.getState().deletePayment('p1');
		await settle();
		expect(Object.keys(useCalendarSyncStore.getState().events)).toEqual(['p1']);

		usePaymentStore.getState().deletePayment('p2');
		await settle();

		expect(mockDelete).toHaveBeenCalledTimes(2);
		expect(useCalendarSyncStore.getState().events).toEqual({});
	});

	it('событие, которого нет в календаре, стирает связь без ошибки', async () => {
		usePaymentStore.setState({ payments: [monthly] });
		link(monthly, 'e1');
		await start();
		mockUpdate.mockResolvedValue('missing');

		usePaymentStore.getState().markPaid('p1', new Date(2026, 11, 20));
		await settle();

		expect(useCalendarSyncStore.getState().events).toEqual({});
		expect(console.warn).not.toHaveBeenCalled();
	});

	it('при недоступном календаре ничего не вызывает', async () => {
		mockAvailable.mockReturnValue(false);
		usePaymentStore.setState({ payments: [monthly] });
		link(monthly, 'e1');
		await start();

		usePaymentStore.getState().deletePayment('p1');
		await settle();

		expect(mockDelete).not.toHaveBeenCalled();
		expect(useCalendarSyncStore.getState().events.p1.eventId).toBe('e1');
	});
});
