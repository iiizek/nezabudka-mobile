import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from 'expo-router';

import { useCalendarSyncStore } from '@/features/calendar-sync';
import { type Payment, usePaymentStore } from '@/entities/payment';
import { i18n } from '@/shared/i18n';
import { confirmAction } from '@/shared/lib/confirm-action';

import { formatPaidMessage } from '../payments.utils';

const SNACK_TIMEOUT_MS = 6000;

interface IUndoSnack {
	entryId: string;
	paymentId: string;
	message: string;
}

/** Отмечает оплату с возможностью отмены и удаляет платёж после подтверждения. */
export function usePaymentActions() {
	const [snack, setSnack] = useState<IUndoSnack | null>(null);

	useEffect(() => {
		if (!snack) return;

		const timer = setTimeout(() => setSnack(null), SNACK_TIMEOUT_MS);

		return () => clearTimeout(timer);
	}, [snack]);

	// При уходе с вкладки плашка больше не нужна.
	useFocusEffect(useCallback(() => () => setSnack(null), []));

	function pay(payment: Payment) {
		const entryId = usePaymentStore.getState().markPaid(payment.id, new Date());

		if (entryId) setSnack({ entryId, paymentId: payment.id, message: formatPaidMessage(payment) });
	}

	function undo() {
		if (!snack) return;

		usePaymentStore.getState().undoPaid(snack.entryId);
		setSnack(null);
	}

	async function requestDelete(payment: Payment, onCancel: () => void) {
		const hasEvent = payment.id in useCalendarSyncStore.getState().events;

		const confirmed = await confirmAction({
			title: i18n.t('payments.deleteTitle', { name: payment.name }),
			message: i18n.t(hasEvent ? 'payments.deleteMessageWithEvent' : 'payments.deleteMessage'),
			action: i18n.t('common.delete'),
		});

		if (!confirmed) return onCancel();

		usePaymentStore.getState().deletePayment(payment.id);
		setSnack((current) => (current?.paymentId === payment.id ? null : current));
	}

	return { snack, pay, undo, requestDelete };
}
