import * as ImagePicker from 'expo-image-picker';

import { deleteFile, moveToDocuments } from '@/shared/api/files.api';

import { useReceiptPhotosStore } from './receipt-photos.store';

const PICKER_OPTIONS: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.7 };

function savePicked(paymentId: string, { assets }: ImagePicker.ImagePickerResult) {
	// Пользователь закрыл камеру или галерею без снимка.
	if (!assets) return;

	const addedAt = Date.now();
	const uri = moveToDocuments(assets[0].uri, 'receipts', `${paymentId}-${addedAt}.jpg`);

	const { photos, setPhoto } = useReceiptPhotosStore.getState();
	const previous = photos[paymentId];
	setPhoto(paymentId, { uri, addedAt });

	if (previous) deleteFile(previous.uri);
}

/** Снимает чек камерой и сохраняет за платежом; `false` значит, что доступа к камере нет. */
export async function takeReceiptPhoto(paymentId: string): Promise<boolean> {
	const { granted } = await ImagePicker.requestCameraPermissionsAsync();

	if (granted) savePicked(paymentId, await ImagePicker.launchCameraAsync(PICKER_OPTIONS));

	return granted;
}

/** Сохраняет за платежом фото, выбранное в галерее. */
export async function pickReceiptPhoto(paymentId: string) {
	savePicked(paymentId, await ImagePicker.launchImageLibraryAsync(PICKER_OPTIONS));
}

/** Удаляет фото платежа вместе с файлом. */
export function removeReceiptPhoto(paymentId: string) {
	const { photos, removePhoto } = useReceiptPhotosStore.getState();
	const photo = photos[paymentId];

	if (!photo) return;

	deleteFile(photo.uri);
	removePhoto(paymentId);
}
