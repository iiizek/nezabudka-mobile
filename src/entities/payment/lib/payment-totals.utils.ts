import { currencies, type Currency, type Payment } from '../model/payment.types';
import { parseDay, toDayString } from './payment-dates.utils';
import { getPaymentStatus } from './payment-status.utils';

export interface ICurrencyTotal {
	currency: Currency;
	amount: number;
}

export interface IMonthTotals {
	count: number;
	byCurrency: ICurrencyTotal[];
}

/** Суммирует платежи по валютам; валюты без платежей в результате нет. */
export function sumByCurrency(payments: Payment[]): ICurrencyTotal[] {
	return currencies
		.map((currency) => ({ currency, items: payments.filter((payment) => payment.currency === currency) }))
		.filter(({ items }) => items.length > 0)
		.map(({ currency, items }) => {
			// Складываем целые копейки, чтобы 0,1 + 0,2 дало ровно 0,3.
			const cents = items.reduce((sum, payment) => sum + Math.round(payment.amount * 100), 0);

			return { currency, amount: cents / 100 };
		});
}

/** Считает платежи и суммы месяца, в который входит `today`. */
export function getMonthTotals(payments: Payment[], today: Date): IMonthTotals {
	const month = toDayString(today).slice(0, 7);
	const inMonth = payments.filter((payment) => payment.due.startsWith(month));

	return { count: inMonth.length, byCurrency: sumByCurrency(inMonth) };
}

/** Суммирует просроченные платежи всех месяцев. */
export function getOverdueTotals(payments: Payment[], today: Date): ICurrencyTotal[] {
	return sumByCurrency(
		payments.filter((payment) => getPaymentStatus(parseDay(payment.due), today).kind === 'overdue')
	);
}
