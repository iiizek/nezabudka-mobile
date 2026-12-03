import * as DocumentPicker from 'expo-document-picker';
import { Directory, File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

/** Записывает текст в файл во временной папке и открывает системное окно «Поделиться». */
export async function shareTextFile(name: string, content: string, mimeType: string): Promise<void> {
	if (!(await Sharing.isAvailableAsync())) throw new Error('Передача файлов недоступна на этом устройстве');

	const file = new File(Paths.cache, name);
	file.create({ overwrite: true });
	await file.write(content);
	await Sharing.shareAsync(file.uri, { mimeType, dialogTitle: name });
}

/** Открывает системный выбор файла и возвращает его текст; при отмене выбора возвращает `null`. */
export async function pickTextFile(): Promise<string | null> {
	const result = await DocumentPicker.getDocumentAsync({ type: '*/*', copyToCacheDirectory: true });

	if (result.canceled) return null;

	return new File(result.assets[0].uri).text();
}

/** Переносит временный файл в постоянную папку приложения и возвращает новый адрес. */
export function moveToDocuments(sourceUri: string, folderName: string, fileName: string): string {
	const folder = new Directory(Paths.document, folderName);
	folder.create({ idempotent: true, intermediates: true });

	const file = new File(sourceUri);
	file.moveSync(new File(folder, fileName));

	return file.uri;
}

/** Удаляет файл, если он есть; сбой не прерывает работу, потому что ссылка на файл уже не нужна. */
export function deleteFile(uri: string) {
	try {
		const file = new File(uri);

		if (file.exists) file.delete();
	} catch (error) {
		console.warn('Не удалось удалить файл', error);
	}
}
