import type { SQLiteDatabase } from 'expo-sqlite';

import {
	historyToRow,
	type IHistoryRow,
	type IPaymentRow,
	paymentToRow,
	rowsToSnapshot,
} from '../lib/payment.rows.utils';
import type { IPaymentSnapshot } from '../model/payment.types';

/** Читает платежи, архив и историю из базы. */
export async function loadPaymentSnapshot(db: SQLiteDatabase): Promise<IPaymentSnapshot> {
	const paymentRows = await db.getAllAsync<IPaymentRow>('SELECT * FROM payments');
	const historyRows = await db.getAllAsync<IHistoryRow>('SELECT * FROM payment_history');

	return rowsToSnapshot(paymentRows, historyRows);
}

/** Заменяет содержимое таблиц целиком: либо записывается всё, либо остаются прежние данные. */
export async function savePaymentSnapshot(db: SQLiteDatabase, { payments, archived, history }: IPaymentSnapshot) {
	const paymentRows = [
		...payments.map((payment) => paymentToRow(payment, false)),
		...archived.map((payment) => paymentToRow(payment, true)),
	];

	await db.withTransactionAsync(async () => {
		await db.runAsync('DELETE FROM payment_history');
		await db.runAsync('DELETE FROM payments');

		for (const row of paymentRows) {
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

		for (const row of history.map(historyToRow)) {
			await db.runAsync(
				'INSERT INTO payment_history (id, payment_id, paid_on, amount, currency, previous_due) VALUES (?, ?, ?, ?, ?, ?)',
				[row.id, row.payment_id, row.paid_on, row.amount, row.currency, row.previous_due]
			);
		}
	});
}
