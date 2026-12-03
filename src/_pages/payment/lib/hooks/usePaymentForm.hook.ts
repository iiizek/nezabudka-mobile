import { useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';

import { parseDay, type Payment, toDayString, usePaymentStore } from '@/entities/payment';

import { type PaymentFormInput, paymentFormSchema, type PaymentFormValues } from '../../model/paymentForm.schema';

function getDefaultValues(payment: Payment | undefined): PaymentFormInput {
	if (!payment) {
		return {
			name: '',
			amount: '',
			currency: 'RUB',
			due: parseDay(toDayString(new Date())),
			repeat: 'month',
			remindDays: 3,
			note: '',
		};
	}

	return {
		name: payment.name,
		amount: String(payment.amount).replace('.', ','),
		currency: payment.currency,
		due: parseDay(payment.due),
		repeat: payment.repeat,
		remindDays: payment.remindDays,
		note: payment.note,
	};
}

/** Готовит форму платежа: начальные значения, проверка и сохранение нового или существующего платежа. */
export function usePaymentForm(payment: Payment | undefined) {
	const saved = useRef(false);

	const form = useForm<PaymentFormInput, unknown, PaymentFormValues>({
		resolver: zodResolver(paymentFormSchema),
		defaultValues: getDefaultValues(payment),
		mode: 'onSubmit',
		reValidateMode: 'onChange',
	});

	function saveValues(values: PaymentFormValues) {
		// Стор синхронный, поэтому isSubmitting не успевает защитить от второго нажатия
		if (saved.current) return;

		saved.current = true;

		const { addPayment, updatePayment } = usePaymentStore.getState();
		const paymentValues = { ...values, due: toDayString(values.due) };

		if (payment) updatePayment(payment.id, paymentValues);
		else addPayment(paymentValues);

		router.back();
	}

	const save = () => void form.handleSubmit(saveValues)();

	return { control: form.control, save, setFocus: form.setFocus };
}
