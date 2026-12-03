import type { Currency, IPaymentHistoryEntry, Payment, PaymentRepeat, RemindDays } from '../model/payment.types';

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

export interface IPaymentSnapshot {
	payments: Payment[];
	archived: Payment[];
	history: IPaymentHistoryEntry[];
}

const currencies: readonly string[] = ['RUB', 'USD', 'EUR'];
const repeats: readonly string[] = ['once', 'week', 'month', 'year'];
const remindDays: readonly number[] = [0, 1, 3, 7];

/** Превращает платёж в строку таблицы; признак архива задаёт вызывающий. */
export function paymentToRow(payment: Payment, archived: boolean): IPaymentRow {
	return {
		id: payment.id,
		name: payment.name,
		amount: payment.amount,
		currency: payment.currency,
		due: payment.due,
		repeat: payment.repeat,
		remind_days: payment.remindDays,
		note: payment.note,
		archived: archived ? 1 : 0,
	};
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

/** Превращает строку в платёж или возвращает `null`, если значения не из допустимого набора. */
export function rowToPayment(row: IPaymentRow): Payment | null {
	if (!currencies.includes(row.currency) || !repeats.includes(row.repeat)) return null;

	if (!remindDays.includes(row.remind_days) || !Number.isFinite(row.amount)) return null;

	return {
		id: row.id,
		name: row.name,
		amount: row.amount,
		currency: row.currency as Currency,
		due: row.due,
		repeat: row.repeat as PaymentRepeat,
		remindDays: row.remind_days as RemindDays,
		note: row.note,
	};
}

function rowToHistoryEntry(row: IHistoryRow): IPaymentHistoryEntry | null {
	if (!currencies.includes(row.currency) || !Number.isFinite(row.amount)) return null;

	return {
		id: row.id,
		paymentId: row.payment_id,
		paidOn: row.paid_on,
		amount: row.amount,
		currency: row.currency as Currency,
		previousDue: row.previous_due,
	};
}

/** Собирает платежи, архив и историю из строк, пропуская повреждённые и осиротевшие. */
export function rowsToSnapshot(paymentRows: IPaymentRow[], historyRows: IHistoryRow[]): IPaymentSnapshot {
	const payments: Payment[] = [];
	const archived: Payment[] = [];

	for (const row of paymentRows) {
		const payment = rowToPayment(row);

		if (!payment) continue;

		(row.archived === 1 ? archived : payments).push(payment);
	}

	const knownIds = new Set([...payments, ...archived].map((payment) => payment.id));
	const history: IPaymentHistoryEntry[] = [];

	for (const row of historyRows) {
		const entry = rowToHistoryEntry(row);

		if (entry && knownIds.has(entry.paymentId)) history.push(entry);
	}

	return { payments, archived, history };
}
