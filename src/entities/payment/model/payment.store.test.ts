import { parseDay } from '../lib/payment-dates.utils';
import { getPaymentStatus } from '../lib/payment-status.utils';
import { getPaymentSnapshot, usePaymentStore } from './payment.store';
import type { IPaymentSnapshot, PaymentValues } from './payment.types';

const rent: PaymentValues = {
	name: 'Аренда',
	amount: 100,
	currency: 'RUB',
	due: '2026-11-22',
	repeat: 'month',
	remindDays: 3,
	note: '',
};

const today = new Date(2026, 10, 24);

const { addPayment, updatePayment, deletePayment, markPaid, undoPaid, loadDemoPayments, restoreSnapshot } =
	usePaymentStore.getState();

beforeEach(() => usePaymentStore.setState(usePaymentStore.getInitialState()));

describe('список платежей', () => {
	it('добавляет платёж и возвращает его идентификатор', () => {
		const id = addPayment(rent);

		expect(getPaymentSnapshot().payments).toEqual([{ id, ...rent }]);
	});

	it('меняет только тот платёж, который правили', () => {
		const id = addPayment(rent);
		const otherId = addPayment(rent);

		updatePayment(id, { ...rent, amount: 250 });

		expect(getPaymentSnapshot().payments).toEqual([
			{ id, ...rent, amount: 250 },
			{ id: otherId, ...rent },
		]);
	});

	it('удаляет платёж вместе с его историей и не трогает остальные', () => {
		const id = addPayment(rent);
		const otherId = addPayment(rent);
		markPaid(id, today);
		markPaid(otherId, today);

		deletePayment(id);

		expect(getPaymentSnapshot()).toMatchObject({
			payments: [{ id: otherId, due: '2026-12-22' }],
			history: [{ paymentId: otherId }],
		});
	});

	it('заполняется примерами со всеми статусами, и повторное нажатие их не удваивает', () => {
		loadDemoPayments();
		loadDemoPayments();

		const { payments } = getPaymentSnapshot();
		const kinds = payments.map(({ due }) => getPaymentStatus(parseDay(due), new Date()).kind);

		expect(payments).toHaveLength(6);
		expect(new Set(kinds)).toEqual(new Set(['overdue', 'soon', 'later']));
	});

	it('целиком заменяется данными из копии', () => {
		markPaid(addPayment(rent), today);

		const backup: IPaymentSnapshot = {
			payments: [{ id: 'p1', ...rent }],
			archived: [{ id: 'p2', ...rent, repeat: 'once' }],
			history: [
				{
					id: 'h1',
					paymentId: 'p2',
					paidOn: '2026-11-22',
					amount: 100,
					currency: 'RUB',
					previousDue: '2026-11-22',
				},
			],
		};

		restoreSnapshot(backup);

		expect(getPaymentSnapshot()).toEqual(backup);
	});
});

describe('оплата и отмена', () => {
	it('оплата сдвигает срок на месяц и попадает в историю', () => {
		const id = addPayment(rent);

		const entryId = markPaid(id, today);

		expect(getPaymentSnapshot()).toEqual({
			payments: [{ id, ...rent, due: '2026-12-22' }],
			archived: [],
			history: [
				{
					id: entryId,
					paymentId: id,
					paidOn: '2026-11-24',
					amount: 100,
					currency: 'RUB',
					previousDue: '2026-11-22',
				},
			],
		});
	});

	it('отмена возвращает исходный срок 31 января, хотя после оплаты он стал 28 февраля', () => {
		const id = addPayment({ ...rent, due: '2027-01-31' });
		const firstEntryId = markPaid(id, today)!;
		const secondEntryId = markPaid(id, today)!;

		undoPaid(secondEntryId);

		expect(getPaymentSnapshot()).toMatchObject({
			payments: [{ due: '2027-02-28' }],
			history: [{ id: firstEntryId }],
		});

		undoPaid(firstEntryId);

		expect(getPaymentSnapshot()).toMatchObject({ payments: [{ due: '2027-01-31' }], history: [] });
	});

	it('разовый платёж после оплаты уходит в архив', () => {
		const id = addPayment({ ...rent, repeat: 'once' });

		markPaid(id, today);

		expect(getPaymentSnapshot()).toMatchObject({ payments: [], archived: [{ id }], history: [{ paymentId: id }] });
	});

	it('отмена возвращает разовый платёж из архива', () => {
		const id = addPayment({ ...rent, repeat: 'once' });

		undoPaid(markPaid(id, today)!);

		expect(getPaymentSnapshot()).toEqual({
			payments: [{ id, ...rent, repeat: 'once' }],
			archived: [],
			history: [],
		});
	});

	it('повторная оплата разового платежа и повторная отмена ничего не меняют', () => {
		const id = addPayment({ ...rent, repeat: 'once' });
		const entryId = markPaid(id, today)!;
		const paid = getPaymentSnapshot();

		expect(markPaid(id, today)).toBeNull();
		expect(getPaymentSnapshot()).toEqual(paid);

		undoPaid(entryId);
		const undone = getPaymentSnapshot();
		undoPaid(entryId);

		expect(getPaymentSnapshot()).toEqual(undone);
	});
});
