import { File } from 'expo-file-system';

import { deleteNoteFile } from './voice-notes.files';

jest.mock('expo-file-system', () => ({
	Directory: jest.fn(),
	File: jest.fn(),
	Paths: { document: 'file:///doc/' },
}));

const MockFile = jest.mocked(File);

describe('deleteNoteFile', () => {
	it('удаляет существующий файл', () => {
		const remove = jest.fn();
		MockFile.mockImplementation(() => ({ exists: true, delete: remove }) as unknown as File);

		deleteNoteFile('file:///a.m4a');

		expect(remove).toHaveBeenCalledTimes(1);
	});

	it('не бросает ошибку, если удалить файл не удалось', () => {
		jest.spyOn(console, 'warn').mockImplementation(() => undefined);

		MockFile.mockImplementation(
			() =>
				({
					exists: true,
					delete: () => {
						throw new Error('нет доступа');
					},
				}) as unknown as File
		);

		expect(() => deleteNoteFile('file:///a.m4a')).not.toThrow();
	});
});
