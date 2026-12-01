import type { Currency, Payment } from '../model/payment.types';
import { getMonthTotals, sumByCurrency } from './payment-totals.utils';

const today = new Date(2026, 10, 24, 10, 0);

function payment(amount: number, due: string, currency: Currency = 'RUB'): Payment {
	return {
		id: `${amount}-${due}-${currency}`,
		name: 'Платёж',
		amount,
		currency,
		due,
		repeat: 'month',
		remindDays: 3,
		note: '',
	};
}

describe('getMonthTotals', () => {
	it('суммирует по валютам в порядке рубли, доллары, евро', () => {
		const totals = getMonthTotals(
			[
				payment(24.9, '2026-11-26', 'EUR'),
				payment(85000, '2026-11-25'),
				payment(900, '2026-11-28'),
				payment(10, '2026-11-27', 'USD'),
			],
			today
		);

		expect(totals).toEqual({
			count: 4,
			byCurrency: [
				{ currency: 'RUB', amount: 85900 },
				{ currency: 'USD', amount: 10 },
				{ currency: 'EUR', amount: 24.9 },
			],
		});
	});

	it('считает 0,1 + 0,2 как 0,3', () => {
		const totals = getMonthTotals([payment(0.1, '2026-11-25'), payment(0.2, '2026-11-26')], today);

		expect(totals.byCurrency).toEqual([{ currency: 'RUB', amount: 0.3 }]);
	});

	it('не включает платёж другого месяца, в том числе соседние дни', () => {
		const totals = getMonthTotals([payment(100, '2026-10-31'), payment(200, '2026-12-01')], today);

		expect(totals).toEqual({ count: 0, byCurrency: [] });
	});

	it('на стыке месяцев не включает завтрашний платёж следующего месяца', () => {
		const totals = getMonthTotals([payment(100, '2026-12-01')], new Date(2026, 10, 30, 12, 0));

		expect(totals.count).toBe(0);
	});

	it('включает просрочку этого месяца', () => {
		const totals = getMonthTotals([payment(500, '2026-11-22')], today);

		expect(totals).toEqual({ count: 1, byCurrency: [{ currency: 'RUB', amount: 500 }] });
	});

	it('не показывает валюту без платежей', () => {
		const totals = getMonthTotals([payment(5, '2026-11-25', 'USD')], today);

		expect(totals.byCurrency.map((item) => item.currency)).toEqual(['USD']);
	});

	it('даёт нули для пустого списка', () => {
		expect(getMonthTotals([], today)).toEqual({ count: 0, byCurrency: [] });
	});
});

describe('sumByCurrency', () => {
	it('считает 0,1 + 0,2 как 0,3', () => {
		expect(sumByCurrency([payment(0.1, '2026-11-25'), payment(0.2, '2026-11-26')])).toEqual([
			{ currency: 'RUB', amount: 0.3 },
		]);
	});

	it('держит порядок рубли, доллары, евро', () => {
		const result = sumByCurrency([
			payment(1, '2026-11-25', 'EUR'),
			payment(2, '2026-11-25', 'USD'),
			payment(3, '2026-11-25'),
		]);

		expect(result.map((item) => item.currency)).toEqual(['RUB', 'USD', 'EUR']);
	});

	it('не включает валюту без платежей', () => {
		expect(sumByCurrency([payment(5, '2026-11-25', 'USD')]).map((item) => item.currency)).toEqual(['USD']);
	});

	it('даёт пустой список для пустого ввода', () => {
		expect(sumByCurrency([])).toEqual([]);
	});
});
