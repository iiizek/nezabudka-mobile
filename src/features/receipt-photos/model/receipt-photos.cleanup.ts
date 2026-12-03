import { usePaymentStore } from '@/entities/payment';

import { removeReceiptPhoto } from './receipt-photos.actions';
import { useReceiptPhotosStore } from './receipt-photos.store';

/** Удаляет фото, когда его платежа не остаётся ни в списке, ни в архиве; возвращает функцию остановки. */
export function startReceiptPhotosCleanup() {
	return usePaymentStore.subscribe(({ payments, archived }) => {
		const keptIds = new Set([...payments, ...archived].map((payment) => payment.id));

		for (const paymentId of Object.keys(useReceiptPhotosStore.getState().photos)) {
			if (!keptIds.has(paymentId)) removeReceiptPhoto(paymentId);
		}
	});
}
