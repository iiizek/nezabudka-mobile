import type { IPaymentHistoryEntry, Payment } from '../model/payment.types';
import { historyToRow, paymentToRow, rowsToSnapshot } from './payment.rows.utils';

const monthly: Payment = {
	id: 'p1',
	name: 'Сервер',
	amount: 24.9,
	currency: 'EUR',
	due: '2026-12-05',
	repeat: 'month',
	remindDays: 3,
	note: '',
};

const once: Payment = { ...monthly, id: 'p2', name: 'Штраф', repeat: 'once', note: 'Срочно' };

const entry: IPaymentHistoryEntry = {
	id: 'h1',
	paymentId: 'p1',
	paidOn: '2026-11-05',
	amount: 24.9,
	currency: 'EUR',
	previousDue: '2026-11-05',
};

describe('сопоставление строк и платежей', () => {
	it('возвращает те же платежи, архив и историю после круга в строки и обратно', () => {
		const snapshot = rowsToSnapshot(
			[paymentToRow(monthly, false), paymentToRow(once, true)],
			[historyToRow(entry)]
		);

		expect(snapshot).toEqual({ payments: [monthly], archived: [once], history: [entry] });
	});

	it('пропускает строки с неизвестными значениями и нечисловой суммой', () => {
		const rows = [
			{ ...paymentToRow(monthly, false), id: 'ok' },
			{ ...paymentToRow(monthly, false), id: 'cur', currency: 'GBP' },
			{ ...paymentToRow(monthly, false), id: 'rep', repeat: 'day' },
			{ ...paymentToRow(monthly, false), id: 'rem', remind_days: 5 },
			{ ...paymentToRow(monthly, false), id: 'amt', amount: Number.NaN },
		];

		expect(rowsToSnapshot(rows, []).payments.map((payment) => payment.id)).toEqual(['ok']);
	});

	it('отбрасывает запись истории платежа, которого нет', () => {
		const orphan = historyToRow({ ...entry, id: 'h2', paymentId: 'missing' });

		expect(rowsToSnapshot([paymentToRow(monthly, false)], [historyToRow(entry), orphan]).history).toEqual([entry]);
	});

	it('сохраняет запись истории разового платежа из архива', () => {
		const onceEntry = { ...entry, id: 'h3', paymentId: 'p2' };

		const snapshot = rowsToSnapshot([paymentToRow(once, true)], [historyToRow(onceEntry)]);

		expect(snapshot.history).toEqual([onceEntry]);
	});
});
