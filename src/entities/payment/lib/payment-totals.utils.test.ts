import type { Currency, Payment } from '../model/payment.types';
import { getMonthTotals, getOverdueTotals, sumByCurrency } from './payment-totals.utils';

const today = new Date(2026, 10, 24, 10);

function payment(amount: number, due: string, currency: Currency = 'RUB'): Payment {
	return { id: due, name: 'Аренда', amount, currency, due, repeat: 'month', remindDays: 3, note: '' };
}

describe('итоги месяца', () => {
	it('складывают каждую валюту отдельно: рубли, доллары, евро', () => {
		const payments = [
			payment(24.9, '2026-11-26', 'EUR'),
			payment(85000, '2026-11-25'),
			payment(900, '2026-11-28'),
			payment(10, '2026-11-27', 'USD'),
		];

		expect(getMonthTotals(payments, today)).toEqual({
			count: 4,
			byCurrency: [
				{ currency: 'RUB', amount: 85900 },
				{ currency: 'USD', amount: 10 },
				{ currency: 'EUR', amount: 24.9 },
			],
		});
	});

	it('включают просроченный платёж этого месяца', () => {
		expect(getMonthTotals([payment(500, '2026-11-01')], today)).toEqual({
			count: 1,
			byCurrency: [{ currency: 'RUB', amount: 500 }],
		});
	});

	it('не включают соседние месяцы и тот же месяц другого года', () => {
		const payments = [payment(100, '2026-10-31'), payment(200, '2026-12-01'), payment(300, '2027-11-24')];

		expect(getMonthTotals(payments, today)).toEqual({ count: 0, byCurrency: [] });
	});
});

it('сумма 0,1 и 0,2 равна ровно 0,3', () => {
	expect(sumByCurrency([payment(0.1, '2026-11-25'), payment(0.2, '2026-11-26')])).toEqual([
		{ currency: 'RUB', amount: 0.3 },
	]);
});

it('просрочка включает прошлые месяцы, но не сегодняшний срок', () => {
	expect(getOverdueTotals([payment(500, '2026-10-05'), payment(100, '2026-11-24')], today)).toEqual([
		{ currency: 'RUB', amount: 500 },
	]);
});
