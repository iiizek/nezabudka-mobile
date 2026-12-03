import type { IPaymentHistoryEntry, Payment } from '../model/payment.types';
import { historyToRow, paymentToRow, rowsToSnapshot } from './payment.rows.utils';

const rent: Payment = {
	id: 'p1',
	name: 'Аренда',
	amount: 24.9,
	currency: 'EUR',
	due: '2026-12-05',
	repeat: 'month',
	remindDays: 3,
	note: 'Договор 14',
};

const fine: Payment = { ...rent, id: 'p2', name: 'Штраф', repeat: 'once' };

const finePaid: IPaymentHistoryEntry = {
	id: 'h1',
	paymentId: 'p2',
	paidOn: '2026-11-05',
	amount: 24.9,
	currency: 'EUR',
	previousDue: '2026-11-05',
};

describe('чтение платежей из базы', () => {
	it('возвращает те же платежи, архив и историю, что были записаны', () => {
		const paymentRows = [paymentToRow(rent, false), paymentToRow(fine, true)];

		expect(rowsToSnapshot(paymentRows, [historyToRow(finePaid)])).toEqual({
			payments: [rent],
			archived: [fine],
			history: [finePaid],
		});
	});

	it('пропускает строки с неизвестными значениями', () => {
		const row = paymentToRow(rent, false);

		const rows = [
			row,
			{ ...row, id: 'p2', currency: 'GBP' },
			{ ...row, id: 'p3', repeat: 'day' },
			{ ...row, id: 'p4', remind_days: 5 },
		];

		expect(rowsToSnapshot(rows, []).payments).toEqual([rent]);
	});

	it('пропускает историю платежа, которого нет', () => {
		expect(rowsToSnapshot([paymentToRow(rent, false)], [historyToRow(finePaid)]).history).toEqual([]);
	});
});
