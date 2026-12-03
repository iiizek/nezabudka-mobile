import { isOneOf } from '@/shared/lib/is-one-of';

import {
	currencies,
	type IPaymentHistoryEntry,
	type IPaymentSnapshot,
	type Payment,
	remindDayOptions,
	repeats,
} from '../model/payment.types';

export interface IPaymentRow {
	id: string;
	name: string;
	amount: number;
	currency: string;
	due: string;
	repeat: string;
	remind_days: number;
	note: string;
	archived: number;
}

export interface IHistoryRow {
	id: string;
	payment_id: string;
	paid_on: string;
	amount: number;
	currency: string;
	previous_due: string;
}

/** Превращает платёж в строку таблицы. */
export function paymentToRow(payment: Payment, archived: boolean): IPaymentRow {
	const { remindDays, ...values } = payment;

	return { ...values, remind_days: remindDays, archived: archived ? 1 : 0 };
}

/** Превращает запись истории в строку таблицы. */
export function historyToRow(entry: IPaymentHistoryEntry): IHistoryRow {
	return {
		id: entry.id,
		payment_id: entry.paymentId,
		paid_on: entry.paidOn,
		amount: entry.amount,
		currency: entry.currency,
		previous_due: entry.previousDue,
	};
}

function rowToPayment(row: IPaymentRow): Payment | null {
	const { id, name, amount, currency, due, repeat, remind_days: remindDays, note } = row;

	if (!isOneOf(currencies, currency) || !isOneOf(repeats, repeat) || !isOneOf(remindDayOptions, remindDays)) {
		return null;
	}

	return { id, name, amount, currency, due, repeat, remindDays, note };
}

function rowToHistoryEntry(row: IHistoryRow): IPaymentHistoryEntry | null {
	const { id, payment_id: paymentId, paid_on: paidOn, amount, currency, previous_due: previousDue } = row;

	if (!isOneOf(currencies, currency)) return null;

	return { id, paymentId, paidOn, amount, currency, previousDue };
}

/** Собирает данные о платежах из строк; повреждённые строки и историю без платежа пропускает. */
export function rowsToSnapshot(paymentRows: IPaymentRow[], historyRows: IHistoryRow[]): IPaymentSnapshot {
	const payments: Payment[] = [];
	const archived: Payment[] = [];
	const history: IPaymentHistoryEntry[] = [];

	for (const row of paymentRows) {
		const payment = rowToPayment(row);

		if (!payment) continue;

		if (row.archived === 1) archived.push(payment);
		else payments.push(payment);
	}

	const knownIds = new Set([...payments, ...archived].map((payment) => payment.id));

	for (const row of historyRows) {
		const entry = rowToHistoryEntry(row);

		if (entry && knownIds.has(entry.paymentId)) history.push(entry);
	}

	return { payments, archived, history };
}
