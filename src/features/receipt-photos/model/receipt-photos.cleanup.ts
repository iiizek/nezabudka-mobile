import { usePaymentStore } from '@/entities/payment';

import { findOrphanedPhotoIds } from '../lib/receipt-photo.utils';
import { deletePhotoFile } from './receipt-photos.files';
import { useReceiptPhotosStore, waitForReceiptPhotosHydration } from './receipt-photos.store';

function removeOrphans() {
	const { payments, archived } = usePaymentStore.getState();
	const { photos, removePhoto } = useReceiptPhotosStore.getState();

	for (const id of findOrphanedPhotoIds(Object.keys(photos), payments, archived)) {
		deletePhotoFile(photos[id].uri);
		removePhoto(id);
	}
}

let stopWatching: (() => void) | null = null;
let startToken = 0;

/** Удаляет фото платежей, которые исчезли совсем; повторный вызов ничего не делает. */
export function startReceiptPhotosCleanup() {
	if (stopWatching) return;

	startToken += 1;
	const token = startToken;
	stopWatching = () => undefined;

	void waitForReceiptPhotosHydration().then(() => {
		if (token !== startToken) return;

		// Подписка берёт текущие списки как исходные: загрузка из базы при запуске идёт до неё и ничего не удаляет.
		let prevPayments = usePaymentStore.getState().payments;
		let prevArchived = usePaymentStore.getState().archived;

		stopWatching = usePaymentStore.subscribe((state) => {
			if (state.payments === prevPayments && state.archived === prevArchived) return;

			prevPayments = state.payments;
			prevArchived = state.archived;
			removeOrphans();
		});
	});
}

/** Снимает подписку на платежи; нужна тестам, приложение её не вызывает. */
export function stopReceiptPhotosCleanup() {
	startToken += 1;
	stopWatching?.();
	stopWatching = null;
}
