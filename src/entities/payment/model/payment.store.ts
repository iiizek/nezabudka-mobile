import { create } from 'zustand';

import { shiftDueByPeriod, toDayString } from '../lib/payment-dates.utils';
import { createDemoPayments } from '../lib/payment-demo.utils';
import type { IPaymentHistoryEntry, IPaymentSnapshot, PaymentValues } from './payment.types';

interface IPaymentActions {
	/** Добавляет платёж и возвращает его идентификатор. */
	addPayment: (values: PaymentValues) => string;
	updatePayment: (id: string, values: PaymentValues) => void;
	/** Заменяет все платежи демо-набором со сроками от сегодняшнего дня. */
	loadDemoPayments: () => void;
	/** Заменяет платежи, архив и историю целиком, например данными копии. */
	restoreSnapshot: (snapshot: IPaymentSnapshot) => void;
	/** Отмечает оплату и возвращает идентификатор записи истории или `null`, если платежа нет. */
	markPaid: (id: string, today: Date) => string | null;
	/** Отменяет оплату: возвращает прежний срок и убирает запись истории. */
	undoPaid: (entryId: string) => void;
	/** Удаляет платёж вместе с его историей. */
	deletePayment: (id: string) => void;
}

let idCounter = 0;

function createId() {
	idCounter += 1;

	return `${Date.now().toString(36)}-${idCounter}`;
}

export const usePaymentStore = create<IPaymentSnapshot & IPaymentActions>()((set, get) => ({
	payments: [],
	archived: [],
	history: [],

	addPayment: (values) => {
		const id = createId();
		set((state) => ({ payments: [...state.payments, { id, ...values }] }));

		return id;
	},

	updatePayment: (id, values) =>
		set((state) => ({
			payments: state.payments.map((payment) => (payment.id === id ? { id, ...values } : payment)),
		})),

	loadDemoPayments: () => set({ payments: createDemoPayments(new Date()), archived: [], history: [] }),

	restoreSnapshot: ({ payments, archived, history }) => set({ payments, archived, history }),

	markPaid: (id, today) => {
		const payment = get().payments.find((item) => item.id === id);

		if (!payment) return null;

		const entry: IPaymentHistoryEntry = {
			id: createId(),
			paymentId: id,
			paidOn: toDayString(today),
			amount: payment.amount,
			currency: payment.currency,
			previousDue: payment.due,
		};

		if (payment.repeat === 'once') {
			set((state) => ({
				payments: state.payments.filter((item) => item.id !== id),
				archived: [...state.archived, payment],
				history: [...state.history, entry],
			}));
		} else {
			const moved = { ...payment, due: shiftDueByPeriod(payment.due, payment.repeat) };

			set((state) => ({
				payments: state.payments.map((item) => (item.id === id ? moved : item)),
				history: [...state.history, entry],
			}));
		}

		return entry.id;
	},

	undoPaid: (entryId) => {
		const entry = get().history.find((item) => item.id === entryId);

		if (!entry) return;

		set((state) => {
			// Разовый платёж после оплаты лежит в архиве, остальные — в списке.
			const unarchived = state.archived.filter((item) => item.id === entry.paymentId);

			return {
				payments: [...state.payments, ...unarchived].map((item) =>
					item.id === entry.paymentId ? { ...item, due: entry.previousDue } : item
				),
				archived: state.archived.filter((item) => item.id !== entry.paymentId),
				history: state.history.filter((item) => item.id !== entryId),
			};
		});
	},

	deletePayment: (id) =>
		set((state) => ({
			payments: state.payments.filter((item) => item.id !== id),
			archived: state.archived.filter((item) => item.id !== id),
			history: state.history.filter((item) => item.paymentId !== id),
		})),
}));

/** Возвращает данные стора без действий. */
export function getPaymentSnapshot(): IPaymentSnapshot {
	const { payments, archived, history } = usePaymentStore.getState();

	return { payments, archived, history };
}
