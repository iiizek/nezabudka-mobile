import { Directory, File, Paths } from 'expo-file-system';

/** Копирует запись в папку приложения и возвращает адрес копии. */
export function persistRecording(sourceUri: string, paymentId: string): string {
	const folder = new Directory(Paths.document, 'voice-notes');
	folder.create({ idempotent: true, intermediates: true });
	const target = new File(folder, `${paymentId}-${Date.now()}.m4a`);
	// Вызывающий код сразу удаляет исходный файл, поэтому копия должна быть готова до возврата.
	new File(sourceUri).copySync(target);

	return target.uri;
}

/** Удаляет файл; ошибка и отсутствие файла не считаются сбоем. */
export function deleteNoteFile(uri: string): void {
	try {
		const file = new File(uri);

		if (file.exists) file.delete();
	} catch (error) {
		console.warn('Не удалось удалить файл голосовой заметки', error);
	}
}
