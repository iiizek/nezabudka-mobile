import { getMonthTotals } from '../lib/payment-totals.utils';
import { initialPaymentState, usePaymentStore } from './payment.store';
import type { PaymentValues } from './payment.types';

const values: PaymentValues = {
	name: 'Кофе',
	amount: 100,
	currency: 'RUB',
	due: '2026-11-25',
	repeat: 'month',
	remindDays: 3,
	note: '',
};

beforeEach(() => {
	usePaymentStore.setState(initialPaymentState);
});

describe('payment store', () => {
	it('добавляет один платёж и возвращает его id', () => {
		const before = usePaymentStore.getState().payments.length;
		const id = usePaymentStore.getState().addPayment(values);
		const { payments } = usePaymentStore.getState();

		expect(payments).toHaveLength(before + 1);
		expect(payments.find((payment) => payment.id === id)).toMatchObject(values);
	});

	it('выдаёт разные id', () => {
		const first = usePaymentStore.getState().addPayment(values);
		const second = usePaymentStore.getState().addPayment(values);

		expect(first).not.toBe(second);
	});

	it('меняет значения записи, не создавая копию и сохраняя id', () => {
		const id = usePaymentStore.getState().addPayment(values);
		const before = usePaymentStore.getState().payments.length;

		usePaymentStore.getState().updatePayment(id, { ...values, amount: 250 });
		const { payments } = usePaymentStore.getState();

		expect(payments).toHaveLength(before);
		expect(payments.find((payment) => payment.id === id)).toEqual({ id, ...values, amount: 250 });
	});

	it('не меняет список при правке несуществующего id', () => {
		const before = usePaymentStore.getState().payments;

		usePaymentStore.getState().updatePayment('missing', values);

		expect(usePaymentStore.getState().payments).toEqual(before);
	});

	it('уменьшает итог месяца, когда срок перенесён в другой месяц', () => {
		usePaymentStore.setState({ payments: [] });
		const today = new Date(2026, 10, 24);
		const id = usePaymentStore.getState().addPayment(values);
		const before = getMonthTotals(usePaymentStore.getState().payments, today);

		usePaymentStore.getState().updatePayment(id, { ...values, due: '2026-12-05' });
		const after = getMonthTotals(usePaymentStore.getState().payments, today);

		expect(before.count).toBe(1);
		expect(after.count).toBe(0);
	});
});
