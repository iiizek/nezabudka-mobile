import { parseDay } from './payment-dates.utils';
import { createDemoPayments } from './payment-demo.utils';
import { sortPaymentsByDue } from './payment-sort.utils';
import { getPaymentStatus } from './payment-status.utils';

const today = new Date(2026, 10, 24, 10, 0);

describe('createDemoPayments', () => {
	it('даёт шесть платежей со всеми тремя статусами', () => {
		const payments = createDemoPayments(today);
		const kinds = new Set(payments.map((payment) => getPaymentStatus(parseDay(payment.due), today).kind));

		expect(payments).toHaveLength(6);
		expect(kinds).toEqual(new Set(['overdue', 'soon', 'later']));
	});

	it('использует уникальные идентификаторы', () => {
		const ids = createDemoPayments(today).map((payment) => payment.id);

		expect(new Set(ids).size).toBe(ids.length);
	});
});

describe('sortPaymentsByDue', () => {
	it('сортирует по сроку и не меняет исходный массив', () => {
		const payments = createDemoPayments(today);
		const reversed = [...payments].reverse();
		const sorted = sortPaymentsByDue(reversed);

		expect(sorted.map((payment) => payment.id)).toEqual(payments.map((payment) => payment.id));
		expect(reversed[0].id).toBe(payments[payments.length - 1].id);
	});
});
