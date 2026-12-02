import type { Payment } from '@/entities/payment';

import { getBodyKey, getFireTime, planNotifications } from './payment-notifications.utils';

const base: Payment = {
	id: 'p1',
	name: 'Аренда офиса',
	amount: 85000,
	currency: 'RUB',
	due: '2026-12-22',
	repeat: 'month',
	remindDays: 3,
	note: '',
};

describe('getFireTime', () => {
	it('ставит 10:00 за 3 дня до срока', () => {
		expect(getFireTime('2026-12-22', 3)).toEqual(new Date(2026, 11, 19, 10));
	});

	it('при нуле дней ставит 10:00 в день срока', () => {
		expect(getFireTime('2026-12-22', 0)).toEqual(new Date(2026, 11, 22, 10));
	});

	it('переходит через месяц и год', () => {
		expect(getFireTime('2027-01-02', 3)).toEqual(new Date(2026, 11, 30, 10));
	});
});

describe('planNotifications', () => {
	const now = new Date(2026, 11, 1, 12);

	it('планирует по одному уведомлению на платёж с данными для текста', () => {
		const second = { ...base, id: 'p2', name: 'Сервер', remindDays: 0 as const };

		expect(planNotifications([base, second], now)).toEqual([
			{
				paymentId: 'p1',
				fireAt: new Date(2026, 11, 19, 10),
				title: 'Аренда офиса',
				daysLeft: 3,
				amount: 85000,
				currency: 'RUB',
			},
			{
				paymentId: 'p2',
				fireAt: new Date(2026, 11, 22, 10),
				title: 'Сервер',
				daysLeft: 0,
				amount: 85000,
				currency: 'RUB',
			},
		]);
	});

	it('не ставит момент ровно сейчас', () => {
		expect(planNotifications([base], new Date(2026, 11, 19, 10))).toEqual([]);
	});

	it('не ставит день срока после 10:00', () => {
		const today = { ...base, due: '2026-12-01', remindDays: 0 as const };

		expect(planNotifications([today], new Date(2026, 11, 1, 10, 1))).toEqual([]);
		expect(planNotifications([today], new Date(2026, 11, 1, 9, 59))).toHaveLength(1);
	});

	it('не ставит срок через 1 день при напоминании за 3', () => {
		expect(planNotifications([{ ...base, due: '2026-12-02' }], now)).toEqual([]);
	});

	it('не ставит просроченный платёж', () => {
		expect(planNotifications([{ ...base, due: '2026-11-20' }], now)).toEqual([]);
	});

	it('для пустого списка возвращает пустой набор', () => {
		expect(planNotifications([], now)).toEqual([]);
	});
});

describe('getBodyKey', () => {
	it('выбирает «сегодня» при нуле дней и «через N дней» иначе', () => {
		expect(getBodyKey(0)).toBe('notifications.dueToday');
		expect(getBodyKey(3)).toBe('notifications.dueIn');
	});
});
