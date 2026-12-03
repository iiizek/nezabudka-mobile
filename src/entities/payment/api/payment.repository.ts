import type { SQLiteDatabase } from 'expo-sqlite';

import {
	historyToRow,
	type IHistoryRow,
	type IPaymentRow,
	type IPaymentSnapshot,
	paymentToRow,
	rowsToSnapshot,
} from '../lib/payment.rows.utils';

export type PaymentDatabase = Pick<SQLiteDatabase, 'getAllAsync' | 'runAsync' | 'withTransactionAsync'>;

/** Читает платежи, архив и историю из базы. */
export async function loadPaymentSnapshot(db: PaymentDatabase): Promise<IPaymentSnapshot> {
	const paymentRows = await db.getAllAsync<IPaymentRow>('SELECT * FROM payments');
	const historyRows = await db.getAllAsync<IHistoryRow>('SELECT * FROM payment_history');

	return rowsToSnapshot(paymentRows, historyRows);
}

/** Заменяет содержимое таблиц снимком целиком в одной транзакции. */
export async function savePaymentSnapshot(db: PaymentDatabase, snapshot: IPaymentSnapshot) {
	await db.withTransactionAsync(async () => {
		await db.runAsync('DELETE FROM payment_history');
		await db.runAsync('DELETE FROM payments');

		const rows = [
			...snapshot.payments.map((payment) => paymentToRow(payment, false)),
			...snapshot.archived.map((payment) => paymentToRow(payment, true)),
		];

		for (const row of rows) {
			await db.runAsync(
				'INSERT INTO payments (id, name, amount, currency, due, repeat, remind_days, note, archived) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
				[
					row.id,
					row.name,
					row.amount,
					row.currency,
					row.due,
					row.repeat,
					row.remind_days,
					row.note,
					row.archived,
				]
			);
		}

		for (const entry of snapshot.history.map(historyToRow)) {
			await db.runAsync(
				'INSERT INTO payment_history (id, payment_id, paid_on, amount, currency, previous_due) VALUES (?, ?, ?, ?, ?, ?)',
				[entry.id, entry.payment_id, entry.paid_on, entry.amount, entry.currency, entry.previous_due]
			);
		}
	});
}
