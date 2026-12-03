import { create } from 'zustand';

import type { IPaymentSnapshot } from '../lib/payment.rows.utils';
import { shiftDueByPeriod, toDayString } from '../lib/payment-dates.utils';
import { createDemoPayments } from '../lib/payment-demo.utils';
import type { IPaymentHistoryEntry, Payment, PaymentValues } from './payment.types';

interface IPaymentState {
	payments: Payment[];
	history: IPaymentHistoryEntry[];
	/** Оплаченные разовые платежи: из списка они уходят, но не теряются. */
	archived: Payment[];
}

interface IPaymentActions {
	/** Добавляет платёж и возвращает его идентификатор. */
	addPayment: (values: PaymentValues) => string;
	/** Заменяет значения платежа, идентификатор сохраняется; неизвестный идентификатор игнорируется. */
	updatePayment: (id: string, values: PaymentValues) => void;
	/** Заменяет все платежи демо-набором со сроками от сегодняшнего дня. */
	loadDemoPayments: () => void;
	/** Заменяет платежи, архив и историю целиком, например данными облачной копии. */
	restoreSnapshot: (snapshot: IPaymentSnapshot) => void;
	/** Отмечает оплату и возвращает id записи истории или `null`, если платежа нет. */
	markPaid: (id: string, today: Date) => string | null;
	/** Отменяет оплату: возвращает прежний срок и убирает запись; неизвестная запись игнорируется. */
	undoPaid: (entryId: string) => void;
	/** Удаляет платёж вместе с его историей; неизвестный идентификатор игнорируется. */
	deletePayment: (id: string) => void;
}

/** Пустое начальное состояние стора; сохранённые данные подставляет `initPaymentStorage`. */
export const initialPaymentState: IPaymentState = {
	payments: [],
	history: [],
	archived: [],
};

let idCounter = 0;

function createId() {
	idCounter += 1;

	return `${Date.now().toString(36)}-${idCounter}`;
}

export const usePaymentStore = create<IPaymentState & IPaymentActions>()((set, get) => ({
	...initialPaymentState,

	addPayment: (values) => {
		const id = createId();
		set((state) => ({ payments: [...state.payments, { id, ...values }] }));

		return id;
	},

	updatePayment: (id, values) =>
		set((state) => ({
			payments: state.payments.map((payment) => (payment.id === id ? { id, ...values } : payment)),
		})),

	loadDemoPayments: () => set({ payments: createDemoPayments(new Date()), history: [], archived: [] }),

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

		set((state) => ({
			history: [...state.history, entry],
			payments:
				payment.repeat === 'once'
					? state.payments.filter((item) => item.id !== id)
					: state.payments.map((item) =>
							item.id === id ? { ...item, due: shiftDueByPeriod(item.due, item.repeat) } : item
						),
			archived: payment.repeat === 'once' ? [...state.archived, payment] : state.archived,
		}));

		return entry.id;
	},

	undoPaid: (entryId) => {
		const entry = get().history.find((item) => item.id === entryId);

		if (!entry) return;

		set((state) => {
			const restored = state.payments.some((item) => item.id === entry.paymentId)
				? state.payments.map((item) =>
						item.id === entry.paymentId ? { ...item, due: entry.previousDue } : item
					)
				: [
						...state.payments,
						...state.archived
							.filter((item) => item.id === entry.paymentId)
							.map((item) => ({ ...item, due: entry.previousDue })),
					];

			return {
				payments: restored,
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
