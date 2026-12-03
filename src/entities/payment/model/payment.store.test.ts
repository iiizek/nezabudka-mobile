import { parseDay } from '../lib/payment-dates.utils';
import { getPaymentStatus } from '../lib/payment-status.utils';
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
	it('начинает с пустого состояния без демо-данных', () => {
		expect(initialPaymentState).toEqual({ payments: [], history: [], archived: [] });
	});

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

	it('заполняет пустой стор шестью платежами с тремя статусами', () => {
		usePaymentStore.setState({ payments: [] });

		usePaymentStore.getState().loadDemoPayments();
		const { payments } = usePaymentStore.getState();
		const kinds = new Set(payments.map((payment) => getPaymentStatus(parseDay(payment.due), new Date()).kind));

		expect(payments).toHaveLength(6);
		expect(kinds).toEqual(new Set(['overdue', 'soon', 'later']));
	});

	it('не дублирует платежи при повторном вызове демо-данных', () => {
		usePaymentStore.setState({ payments: [] });

		usePaymentStore.getState().loadDemoPayments();
		usePaymentStore.getState().loadDemoPayments();

		expect(usePaymentStore.getState().payments).toHaveLength(6);
	});

	describe('оплата, отмена и удаление', () => {
		const today = new Date(2026, 10, 24);

		const setup = (overrides: Partial<PaymentValues> = {}) => {
			usePaymentStore.setState({ payments: [], history: [], archived: [] });

			return usePaymentStore.getState().addPayment({ ...values, due: '2026-11-22', ...overrides });
		};

		const find = (id: string) => usePaymentStore.getState().payments.find((payment) => payment.id === id);

		it('сдвигает срок месячного платежа и пишет историю с прежним сроком', () => {
			const id = setup();

			const entryId = usePaymentStore.getState().markPaid(id, today);
			const { history } = usePaymentStore.getState();

			expect(find(id)).toEqual({ id, ...values, due: '2026-12-22' });

			expect(history).toEqual([
				{
					id: entryId,
					paymentId: id,
					paidOn: '2026-11-24',
					amount: 100,
					currency: 'RUB',
					previousDue: '2026-11-22',
				},
			]);
		});

		it('переносит разовый платёж в архив', () => {
			const id = setup({ repeat: 'once' });

			usePaymentStore.getState().markPaid(id, today);
			const state = usePaymentStore.getState();

			expect(find(id)).toBeUndefined();
			expect(state.archived.map((payment) => payment.id)).toEqual([id]);
			expect(state.history).toHaveLength(1);
		});

		it('игнорирует оплату неизвестного платежа', () => {
			setup();
			const before = usePaymentStore.getState();

			const entryId = usePaymentStore.getState().markPaid('missing', today);

			expect(entryId).toBeNull();
			expect(usePaymentStore.getState().payments).toEqual(before.payments);
			expect(usePaymentStore.getState().history).toEqual([]);
			expect(usePaymentStore.getState().archived).toEqual([]);
		});

		it('отменяет оплату месячного платежа', () => {
			const id = setup();
			const entryId = usePaymentStore.getState().markPaid(id, today)!;

			usePaymentStore.getState().undoPaid(entryId);

			expect(find(id)?.due).toBe('2026-11-22');
			expect(usePaymentStore.getState().history).toEqual([]);
		});

		it('возвращает разовый платёж из архива при отмене', () => {
			const id = setup({ repeat: 'once' });
			const entryId = usePaymentStore.getState().markPaid(id, today)!;

			usePaymentStore.getState().undoPaid(entryId);

			expect(find(id)?.due).toBe('2026-11-22');
			expect(usePaymentStore.getState().archived).toEqual([]);
			expect(usePaymentStore.getState().history).toEqual([]);
		});

		it('не меняет данные при повторной отмене и неизвестной записи', () => {
			const id = setup();
			const entryId = usePaymentStore.getState().markPaid(id, today)!;
			usePaymentStore.getState().undoPaid(entryId);
			const before = usePaymentStore.getState();

			usePaymentStore.getState().undoPaid(entryId);
			usePaymentStore.getState().undoPaid('missing');

			expect(usePaymentStore.getState().payments).toEqual(before.payments);
			expect(usePaymentStore.getState().history).toEqual(before.history);
		});

		it('отменяет только последнюю из двух оплат подряд', () => {
			const id = setup();
			const first = usePaymentStore.getState().markPaid(id, today)!;
			const second = usePaymentStore.getState().markPaid(id, today)!;

			usePaymentStore.getState().undoPaid(second);

			expect(find(id)?.due).toBe('2026-12-22');
			expect(usePaymentStore.getState().history.map((entry) => entry.id)).toEqual([first]);
		});

		it('удаляет платёж с историей и не трогает остальные', () => {
			const id = setup();
			const otherId = usePaymentStore.getState().addPayment({ ...values, due: '2026-11-30' });
			usePaymentStore.getState().markPaid(id, today);
			usePaymentStore.getState().markPaid(id, today);
			usePaymentStore.getState().markPaid(otherId, today);

			usePaymentStore.getState().deletePayment(id);
			const state = usePaymentStore.getState();

			expect(find(id)).toBeUndefined();
			expect(state.history.map((entry) => entry.paymentId)).toEqual([otherId]);
			expect(find(otherId)?.due).toBe('2026-12-30');
		});

		it('игнорирует удаление неизвестного id', () => {
			const id = setup();

			usePaymentStore.getState().deletePayment('missing');

			expect(find(id)).toBeDefined();
		});
	});

	describe('замена данных', () => {
		const restored = {
			payments: [{ id: 'p1', ...values, due: '2026-12-22' }],
			archived: [{ id: 'p2', ...values, repeat: 'once' as const }],
			history: [
				{
					id: 'h1',
					paymentId: 'p1',
					paidOn: '2026-11-22',
					amount: 100,
					currency: 'RUB' as const,
					previousDue: '2026-11-22',
				},
			],
		};

		it('убирает прежние платежи, архив и историю', () => {
			const oldId = usePaymentStore.getState().addPayment(values);
			usePaymentStore.getState().markPaid(oldId, new Date(2026, 10, 24));

			usePaymentStore.getState().restoreSnapshot(restored);
			const state = usePaymentStore.getState();

			expect(state.payments).toEqual(restored.payments);
			expect(state.archived).toEqual(restored.archived);
			expect(state.history).toEqual(restored.history);
		});

		it('возвращает прежний срок при отмене оплаты из восстановленной истории', () => {
			usePaymentStore.getState().restoreSnapshot(restored);

			usePaymentStore.getState().undoPaid('h1');
			const state = usePaymentStore.getState();

			expect(state.payments[0]?.due).toBe('2026-11-22');
			expect(state.history).toEqual([]);
		});
	});
});
