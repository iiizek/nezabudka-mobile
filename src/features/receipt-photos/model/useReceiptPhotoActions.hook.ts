import { useState } from 'react';
import { Alert } from 'react-native';

import { i18n } from '@/shared/i18n';

import {
	pickReceiptPhoto,
	type ReceiptPhotoResult,
	removeReceiptPhoto,
	takeReceiptPhoto,
} from './receipt-photos.actions';

function reportResult(result: ReceiptPhotoResult) {
	if (result === 'denied') {
		Alert.alert(i18n.t('receiptPhoto.deniedTitle'), i18n.t('receiptPhoto.deniedMessage'));
	} else if (result === 'failed') {
		Alert.alert(i18n.t('receiptPhoto.saveError'));
	}
}

/** Даёт действия с фото чека платежа: съёмка, галерея и удаление с подтверждением; `busy` блокирует кнопки. */
export function useReceiptPhotoActions(paymentId: string, onRemoved?: () => void) {
	const [busy, setBusy] = useState(false);

	async function run(action: (id: string) => Promise<ReceiptPhotoResult>) {
		setBusy(true);

		try {
			reportResult(await action(paymentId));
		} finally {
			setBusy(false);
		}
	}

	function remove() {
		Alert.alert(
			i18n.t('receiptPhoto.removeTitle'),
			i18n.t('receiptPhoto.removeMessage'),
			[
				{ text: i18n.t('common.cancel'), style: 'cancel' },
				{
					text: i18n.t('common.delete'),
					style: 'destructive',
					onPress: () => {
						removeReceiptPhoto(paymentId);
						onRemoved?.();
					},
				},
			],
			{ cancelable: true }
		);
	}

	return {
		busy,
		take: () => run(takeReceiptPhoto),
		pick: () => run(pickReceiptPhoto),
		remove,
	};
}
