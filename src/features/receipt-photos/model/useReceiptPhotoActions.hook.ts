import { Alert } from 'react-native';

import { i18n } from '@/shared/i18n';
import { confirmAction } from '@/shared/lib/confirm-action';
import { useOperation } from '@/shared/lib/useOperation.hook';

import { pickReceiptPhoto, removeReceiptPhoto, takeReceiptPhoto } from './receipt-photos.actions';

function showSaveError(error: unknown) {
	console.warn('Не удалось сохранить фото чека', error);
	Alert.alert(i18n.t('receiptPhoto.saveError'));
}

/** Даёт съёмку чека, выбор из галереи и удаление с подтверждением; `busy` блокирует кнопки на время съёмки. */
export function useReceiptPhotoActions(paymentId: string) {
	const { operation, run } = useOperation<'take' | 'pick'>();

	const take = () =>
		run('take', async () => {
			if (await takeReceiptPhoto(paymentId)) return;

			Alert.alert(i18n.t('receiptPhoto.deniedTitle'), i18n.t('receiptPhoto.deniedMessage'));
		}).catch(showSaveError);

	const pick = () => run('pick', () => pickReceiptPhoto(paymentId)).catch(showSaveError);

	/** Возвращает, удалено ли фото. */
	async function remove() {
		const confirmed = await confirmAction({
			title: i18n.t('receiptPhoto.removeTitle'),
			message: i18n.t('receiptPhoto.removeMessage'),
			action: i18n.t('common.delete'),
		});

		if (confirmed) removeReceiptPhoto(paymentId);

		return confirmed;
	}

	return { busy: operation !== null, take, pick, remove };
}
