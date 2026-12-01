import type { Currency, Payment } from '../model/payment.types';

export interface ICurrencyTotal {
	currency: Currency;
	amount: number;
}

export interface IMonthTotals {
	count: number;
	byCurrency: ICurrencyTotal[];
}

const CURRENCY_ORDER: Currency[] = ['RUB', 'USD', 'EUR'];

/** Считает платежи и суммы по валютам, срок которых в том же календарном месяце, что и `today`. */
export function getMonthTotals(payments: Payment[], today: Date): IMonthTotals {
	const month = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
	const inMonth = payments.filter((payment) => payment.due.slice(0, 7) === month);

	const byCurrency = CURRENCY_ORDER.flatMap((currency) => {
		const items = inMonth.filter((payment) => payment.currency === currency);
		if (items.length === 0) return [];

		// Копейки складываем целыми числами, чтобы 0,1 + 0,2 дало ровно 0,3
		const cents = items.reduce((sum, payment) => sum + Math.round(payment.amount * 100), 0);
		return [{ currency, amount: cents / 100 }];
	});

	return { count: inMonth.length, byCurrency };
}
