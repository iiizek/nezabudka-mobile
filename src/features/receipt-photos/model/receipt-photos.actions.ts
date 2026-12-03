import * as ImagePicker from 'expo-image-picker';

import { deletePhotoFile, persistPhoto } from './receipt-photos.files';
import { useReceiptPhotosStore } from './receipt-photos.store';

/** Итог действия: `saved` — фото сохранено, `cancelled` — ничего не изменилось, `denied` — нет доступа к камере. */
export type ReceiptPhotoResult = 'saved' | 'cancelled' | 'denied' | 'failed';

const PICKER_OPTIONS: ImagePicker.ImagePickerOptions = {
	mediaTypes: ['images'],
	quality: 0.7,
	allowsEditing: false,
};

let busy = false;

async function saveFromPicker(
	paymentId: string,
	launch: () => Promise<ImagePicker.ImagePickerResult>
): Promise<ReceiptPhotoResult> {
	let pickedUri: string | undefined;

	try {
		const picked = await launch();

		if (picked.canceled || !picked.assets[0]) return 'cancelled';

		pickedUri = picked.assets[0].uri;
		const stored = persistPhoto(pickedUri, paymentId);
		const { photos, setPhoto } = useReceiptPhotosStore.getState();
		const previous = photos[paymentId];
		setPhoto(paymentId, { uri: stored, addedAt: Date.now() });

		if (previous) deletePhotoFile(previous.uri);

		return 'saved';
	} catch (error) {
		console.warn('Не удалось сохранить фото чека', error);

		return 'failed';
	} finally {
		if (pickedUri) deletePhotoFile(pickedUri);
	}
}

async function runExclusive(action: () => Promise<ReceiptPhotoResult>): Promise<ReceiptPhotoResult> {
	if (busy) return 'cancelled';

	busy = true;

	try {
		return await action();
	} finally {
		busy = false;
	}
}

/** Снимает чек камерой и сохраняет за платежом; доступ к камере просит в этот момент. */
export function takeReceiptPhoto(paymentId: string): Promise<ReceiptPhotoResult> {
	return runExclusive(async () => {
		try {
			const permission = await ImagePicker.requestCameraPermissionsAsync();

			if (!permission.granted) return 'denied';
		} catch (error) {
			console.warn('Не удалось запросить доступ к камере', error);

			return 'failed';
		}

		return saveFromPicker(paymentId, () => ImagePicker.launchCameraAsync(PICKER_OPTIONS));
	});
}

/** Сохраняет за платежом изображение, выбранное в системной галерее. */
export function pickReceiptPhoto(paymentId: string): Promise<ReceiptPhotoResult> {
	return runExclusive(() => saveFromPicker(paymentId, () => ImagePicker.launchImageLibraryAsync(PICKER_OPTIONS)));
}

/** Удаляет фото платежа вместе с файлом и связью. */
export function removeReceiptPhoto(paymentId: string): void {
	const { photos, removePhoto } = useReceiptPhotosStore.getState();
	const current = photos[paymentId];

	if (!current) return;

	deletePhotoFile(current.uri);
	removePhoto(paymentId);
}
