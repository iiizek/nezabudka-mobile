import { Directory, File, Paths } from 'expo-file-system';

/** Копирует снимок в папку приложения и возвращает адрес копии. */
export function persistPhoto(sourceUri: string, paymentId: string): string {
	const folder = new Directory(Paths.document, 'receipts');
	folder.create({ idempotent: true, intermediates: true });
	const target = new File(folder, `${paymentId}-${Date.now()}.jpg`);
	// Вызывающий код сразу удаляет исходный файл, поэтому копия должна быть готова до возврата.
	new File(sourceUri).copySync(target);

	return target.uri;
}

/** Удаляет файл; ошибка и отсутствие файла не считаются сбоем. */
export function deletePhotoFile(uri: string): void {
	try {
		const file = new File(uri);

		if (file.exists) file.delete();
	} catch (error) {
		console.warn('Не удалось удалить файл фото чека', error);
	}
}
