import { formatPaymentStatus, getPaymentStatus } from './payment-status.utils';

describe('статус платежа', () => {
	it.each([
		[-1, 'overdue'],
		[0, 'soon'],
		[7, 'soon'],
		[8, 'later'],
	])('за %d дн. до срока — «%s»', (days, kind) => {
		const due = new Date(2026, 10, 24 + days);
		const today = new Date(2026, 10, 24, 10);

		expect(getPaymentStatus(due, today)).toEqual({ kind, days });
	});

	it('считает календарные дни, а не прошедшие часы', () => {
		const lateEvening = new Date(2026, 10, 24, 23, 59);

		expect(getPaymentStatus(lateEvening, new Date(2026, 10, 24, 0, 1)).days).toBe(0);
		expect(getPaymentStatus(new Date(2026, 10, 25), lateEvening).days).toBe(1);
	});
});

describe('подпись статуса', () => {
	it.each([
		[-2, 'Просрочен на 2 дня'],
		[0, 'Сегодня'],
		[1, 'Через 1 день'],
		[2, 'Через 2 дня'],
		[5, 'Через 5 дней'],
	])('за %d дн. до срока — «%s»', (days, expected) => {
		expect(formatPaymentStatus({ kind: 'soon', days }).replace(/\s/g, ' ')).toBe(expected);
	});
});
