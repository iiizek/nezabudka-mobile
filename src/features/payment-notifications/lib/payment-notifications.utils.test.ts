import type { Payment } from '@/entities/payment';

import { formatReminder, planNotifications } from './payment-notifications.utils';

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

const tax: Payment = { ...rent, id: 'p2', name: 'Налог', remindDays: 0 };

describe('напоминание о платеже', () => {
	it('приходит в 10:00 за выбранное число дней до срока', () => {
		expect(planNotifications([rent, tax], new Date(2026, 11, 1))).toEqual([
			{ payment: rent, fireAt: new Date(2026, 11, 19, 10) },
			{ payment: tax, fireAt: new Date(2026, 11, 22, 10) },
		]);
	});

	it('не планируется, если его время уже прошло', () => {
		expect(planNotifications([tax], new Date(2026, 11, 22, 9, 59))).toHaveLength(1);
		expect(planNotifications([tax], new Date(2026, 11, 22, 10, 1))).toEqual([]);
	});

	it('говорит, когда срок и сколько платить', () => {
		expect(formatReminder(rent).replace(/\s/g, ' ')).toBe('Срок платежа через 3 дня: 85 000,00 ₽');
		expect(formatReminder(tax).replace(/\s/g, ' ')).toBe('Срок платежа сегодня: 85 000,00 ₽');
	});
});
