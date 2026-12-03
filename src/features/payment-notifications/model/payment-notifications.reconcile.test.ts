import { initialPaymentState, type IPaymentSnapshot, type Payment, usePaymentStore } from '@/entities/payment';
import { initialSettingsState, useSettingsStore } from '@/entities/settings';
import { cancelAll, getNotificationAccess, isNotificationsAvailable, scheduleAt } from '@/shared/api/notifications.api';
import { i18n } from '@/shared/i18n';

import { enqueueNotificationTask } from './payment-notifications.queue';
import { startPaymentNotifications, stopPaymentNotifications } from './payment-notifications.reconcile';

jest.mock('@react-native-async-storage/async-storage', () =>
	jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

jest.mock('@/shared/api/notifications.api', () => ({
	isNotificationsAvailable: jest.fn(),
	getNotificationAccess: jest.fn(),
	requestNotificationAccess: jest.fn(),
	scheduleAt: jest.fn(),
	cancelAll: jest.fn(),
	showNow: jest.fn(),
}));

const mockAvailable = jest.mocked(isNotificationsAvailable);
const mockAccess = jest.mocked(getNotificationAccess);
const mockSchedule = jest.mocked(scheduleAt);
const mockCancelAll = jest.mocked(cancelAll);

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

const once: Payment = { ...monthly, id: 'p2', name: 'Налог', repeat: 'once', due: '2026-12-25', remindDays: 0 };

/** Уведомления, которые сейчас стоят у системы: название, текст и момент. */
let scheduled: { title: string; body: string; at: Date }[] = [];

const settle = async () => {
	await new Promise<void>((resolve) => setImmediate(resolve));
	await enqueueNotificationTask(async () => undefined);
};

async function start() {
	startPaymentNotifications();
	await settle();
}

function enable() {
	useSettingsStore.setState({ notificationsEnabled: true });
}

beforeEach(async () => {
	jest.useFakeTimers({ now: new Date(2026, 11, 1, 12), doNotFake: ['setImmediate', 'nextTick', 'queueMicrotask'] });
	stopPaymentNotifications();
	await i18n.changeLanguage('ru');
	usePaymentStore.setState(initialPaymentState);
	useSettingsStore.setState(initialSettingsState);
	scheduled = [];
	mockAvailable.mockReturnValue(true);
	mockAccess.mockResolvedValue(true);
	mockCancelAll.mockReset();

	mockCancelAll.mockImplementation(async () => {
		scheduled = [];
	});

	mockSchedule.mockReset();

	mockSchedule.mockImplementation(async (content, at) => {
		scheduled.push({ title: content.title, body: content.body, at });

		return 'id';
	});

	jest.spyOn(console, 'warn').mockImplementation(() => undefined);
});

afterEach(() => jest.useRealTimers());
afterAll(() => stopPaymentNotifications());

describe('слежение за уведомлениями', () => {
	it('при включённом флаге ставит по одному уведомлению на платёж с текстом', async () => {
		usePaymentStore.setState({ payments: [monthly, once] });
		enable();
		await start();

		expect(scheduled).toHaveLength(2);
		expect(scheduled[0]).toMatchObject({ title: 'Аренда офиса', at: new Date(2026, 11, 19, 10) });
		expect(scheduled[0].body).toContain('через 3');
		expect(scheduled[1]).toMatchObject({ title: 'Налог', at: new Date(2026, 11, 25, 10) });
		expect(scheduled[1].body).toContain('сегодня');
	});

	it('при выключенном флаге только отменяет набор', async () => {
		usePaymentStore.setState({ payments: [monthly] });
		await start();

		expect(mockCancelAll).toHaveBeenCalled();
		expect(mockSchedule).not.toHaveBeenCalled();
	});

	it('включение и выключение флага ставят и отменяют набор', async () => {
		usePaymentStore.setState({ payments: [monthly] });
		await start();

		useSettingsStore.getState().setNotificationsEnabled(true);
		await settle();
		expect(scheduled).toHaveLength(1);

		useSettingsStore.getState().setNotificationsEnabled(false);
		await settle();
		expect(scheduled).toEqual([]);
	});

	it('оплата повторяющегося платежа переносит уведомление, отмена возвращает', async () => {
		usePaymentStore.setState({ payments: [monthly] });
		enable();
		await start();

		const entryId = usePaymentStore.getState().markPaid('p1', new Date(2026, 11, 20));
		await settle();
		expect(scheduled.map((item) => item.at)).toEqual([new Date(2027, 0, 19, 10)]);

		usePaymentStore.getState().undoPaid(entryId!);
		await settle();
		expect(scheduled.map((item) => item.at)).toEqual([new Date(2026, 11, 19, 10)]);
	});

	it('оплата разового платежа убирает уведомление', async () => {
		usePaymentStore.setState({ payments: [once] });
		enable();
		await start();
		expect(scheduled).toHaveLength(1);

		usePaymentStore.getState().markPaid('p2', new Date(2026, 11, 20));
		await settle();

		expect(scheduled).toEqual([]);
	});

	it('правка платежа ставит уведомление на новый день', async () => {
		usePaymentStore.setState({ payments: [monthly] });
		enable();
		await start();

		const { id: _id, ...values } = monthly;
		usePaymentStore.getState().updatePayment('p1', { ...values, due: '2026-12-25', remindDays: 7 });
		await settle();

		expect(scheduled.map((item) => item.at)).toEqual([new Date(2026, 11, 18, 10)]);
	});

	it('удаление платежа убирает уведомление', async () => {
		usePaymentStore.setState({ payments: [monthly, once] });
		enable();
		await start();

		usePaymentStore.getState().deletePayment('p1');
		await settle();

		expect(scheduled.map((item) => item.title)).toEqual(['Налог']);
	});

	it('замена данных убирает пропавшие уведомления и двигает изменённые', async () => {
		usePaymentStore.setState({ payments: [monthly, once] });
		enable();
		await start();

		const snapshot: IPaymentSnapshot = {
			payments: [{ ...once, due: '2026-12-28' }],
			archived: [],
			history: [],
		};

		usePaymentStore.getState().restoreSnapshot(snapshot);
		await settle();

		expect(scheduled.map((item) => [item.title, item.at])).toEqual([['Налог', new Date(2026, 11, 28, 10)]]);
	});

	it('смена языка пересоздаёт уведомления с английским текстом', async () => {
		usePaymentStore.setState({ payments: [monthly] });
		enable();
		await start();

		await i18n.changeLanguage('en');
		await settle();

		expect(scheduled).toHaveLength(1);
		expect(scheduled[0].body).toContain('Payment is due in 3 days');
	});

	it('без разрешения ничего не ставит', async () => {
		mockAccess.mockResolvedValue(false);
		usePaymentStore.setState({ payments: [monthly] });
		enable();
		await start();

		expect(mockSchedule).not.toHaveBeenCalled();
	});

	it('сбой одного уведомления не мешает остальным', async () => {
		usePaymentStore.setState({ payments: [monthly, once] });
		mockSchedule.mockRejectedValueOnce(new Error('сбой'));
		enable();
		await start();

		expect(scheduled.map((item) => item.title)).toEqual(['Налог']);
	});

	it('повторные проходы не плодят дубликаты', async () => {
		usePaymentStore.setState({ payments: [monthly] });
		enable();
		await start();

		usePaymentStore.setState({ payments: [{ ...monthly }] });
		await settle();
		usePaymentStore.setState({ payments: [{ ...monthly }] });
		await settle();

		expect(scheduled).toHaveLength(1);
	});

	it('повторный вызов запуска не создаёт вторую подписку', async () => {
		usePaymentStore.setState({ payments: [monthly] });
		enable();
		await start();
		startPaymentNotifications();
		await settle();
		mockCancelAll.mockClear();

		usePaymentStore.setState({ payments: [{ ...monthly }] });
		await settle();

		expect(mockCancelAll).toHaveBeenCalledTimes(1);
	});

	it('при недоступном модуле ничего не вызывает и не падает', async () => {
		mockAvailable.mockReturnValue(false);
		usePaymentStore.setState({ payments: [monthly] });
		enable();
		await start();

		expect(mockCancelAll).not.toHaveBeenCalled();
		expect(mockSchedule).not.toHaveBeenCalled();
	});
});
