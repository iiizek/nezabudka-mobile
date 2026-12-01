import { create } from 'zustand';

import { createDemoPayments } from '../lib/payment-demo.utils';
import type { Payment, PaymentValues } from './payment.types';

interface IPaymentState {
	payments: Payment[];
}

interface IPaymentActions {
	/** Добавляет платёж и возвращает его идентификатор. */
	addPayment: (values: PaymentValues) => string;
	/** Заменяет значения платежа, идентификатор сохраняется; неизвестный идентификатор игнорируется. */
	updatePayment: (id: string, values: PaymentValues) => void;
	/** Заменяет все платежи демо-набором со сроками от сегодняшнего дня. */
	loadDemoPayments: () => void;
}

/** Начальное состояние стора; демо-данные временные, пока нет базы (шаг 9). */
export const initialPaymentState: IPaymentState = {
	payments: createDemoPayments(new Date()),
};

let idCounter = 0;

function createPaymentId() {
	idCounter += 1;
	return `${Date.now().toString(36)}-${idCounter}`;
}

export const usePaymentStore = create<IPaymentState & IPaymentActions>()((set) => ({
	...initialPaymentState,
	addPayment: (values) => {
		const id = createPaymentId();
		set((state) => ({ payments: [...state.payments, { id, ...values }] }));
		return id;
	},
	updatePayment: (id, values) =>
		set((state) => ({
			payments: state.payments.map((payment) => (payment.id === id ? { id, ...values } : payment)),
		})),
	loadDemoPayments: () => set({ payments: createDemoPayments(new Date()) }),
}));
