import { type Payment, usePaymentStore } from '@/entities/payment';
import { useSettingsStore } from '@/entities/settings';
import { cancelAll, scheduleAt } from '@/shared/api/notifications.api';
import { i18n } from '@/shared/i18n';

import { startPaymentNotifications } from './payment-notifications.watcher';

jest.mock('@/shared/api/notifications.api', () => ({
	isNotificationsAvailable: () => true,
	hasNotificationAccess: () => Promise.resolve(true),
	scheduleAt: jest.fn(),
	cancelAll: jest.fn(),
}));

const rent: Payment = {
	id: 'p1',
	name: 'Аренда',
	amount: 85000,
	currency: 'RUB',
	due: '2026-12-22',
	repeat: 'month',
	remindDays: 3,
	note: '',
};

/** Уведомления, которые сейчас запланированы в телефоне. */
let scheduled: { title: string; body: string; date: Date }[];

let stop: ReturnType<typeof startPaymentNotifications>;

const waitForNotifications = () => new Promise<void>((resolve) => setImmediate(resolve));

beforeEach(async () => {
	jest.useFakeTimers({ now: new Date(2026, 11, 1), doNotFake: ['setImmediate'] });
	scheduled = [];

	jest.mocked(cancelAll).mockImplementation(async () => {
		scheduled = [];
	});

	jest.mocked(scheduleAt).mockImplementation(async (content, date) => {
		scheduled.push({ ...content, date });
	});

	usePaymentStore.setState({ ...usePaymentStore.getInitialState(), payments: [rent] });
	useSettingsStore.setState({ notificationsEnabled: true });
	stop = startPaymentNotifications();
	await waitForNotifications();
});

afterEach(async () => {
	stop?.();
	jest.useRealTimers();
	await i18n.changeLanguage('ru');
});

describe('уведомления о платежах', () => {
	it('отменяются при выключении переключателя и планируются при включении', async () => {
		useSettingsStore.getState().setNotificationsEnabled(false);
		await waitForNotifications();
		expect(scheduled).toEqual([]);

		useSettingsStore.getState().setNotificationsEnabled(true);
		await waitForNotifications();

		expect(scheduled).toEqual([
			{ title: 'Аренда', body: expect.stringContaining('через 3'), date: new Date(2026, 11, 19, 10) },
		]);
	});

	it('переносятся после оплаты и возвращаются после отмены', async () => {
		const entryId = usePaymentStore.getState().markPaid('p1', new Date())!;
		await waitForNotifications();
		expect(scheduled.map(({ date }) => date)).toEqual([new Date(2027, 0, 19, 10)]);

		usePaymentStore.getState().undoPaid(entryId);
		await waitForNotifications();
		expect(scheduled.map(({ date }) => date)).toEqual([new Date(2026, 11, 19, 10)]);
	});

	it('не удваиваются, если платежи изменились два раза подряд', async () => {
		usePaymentStore.setState({ payments: [{ ...rent }] });
		usePaymentStore.setState({ payments: [{ ...rent }] });
		await waitForNotifications();

		expect(scheduled).toHaveLength(1);
	});

	it('планируются для остальных платежей, если с одним случилась ошибка', async () => {
		jest.spyOn(console, 'warn').mockImplementation();
		jest.mocked(scheduleAt).mockRejectedValueOnce(new Error('сбой'));

		usePaymentStore.setState({ payments: [rent, { ...rent, id: 'p2', name: 'Налог' }] });
		await waitForNotifications();

		expect(scheduled.map(({ title }) => title)).toEqual(['Налог']);
	});

	it('переводятся при смене языка', async () => {
		await i18n.changeLanguage('en');
		await waitForNotifications();

		expect(scheduled.map(({ body }) => body)).toEqual([expect.stringContaining('Payment is due in 3')]);
	});
});
