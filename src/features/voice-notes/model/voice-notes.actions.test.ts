import { deleteFile, moveToDocuments } from '@/shared/api/files.api';

import { saveVoiceNote } from './voice-notes.actions';
import { useVoiceNotesStore } from './voice-notes.store';

jest.mock('@/shared/api/files.api', () => ({ deleteFile: jest.fn(), moveToDocuments: jest.fn() }));

const mockMove = jest.mocked(moveToDocuments);

const oldNote = { uri: 'file:///voice-notes/old.m4a', durationMs: 4000 };
const recorded = { uri: 'file:///cache/new.m4a', durationMs: 9000 };

const getNote = () => useVoiceNotesStore.getState().notes.p1;

beforeEach(() => {
	jest.resetAllMocks();
	useVoiceNotesStore.setState({ notes: { p1: oldNote } });
});

describe('новая запись', () => {
	it('заменяет прежнюю заметку и удаляет её файл', () => {
		mockMove.mockReturnValue('file:///voice-notes/new.m4a');

		saveVoiceNote('p1', recorded);

		expect(getNote()).toEqual({ uri: 'file:///voice-notes/new.m4a', durationMs: 9000 });
		expect(deleteFile).toHaveBeenCalledWith(oldNote.uri);
	});

	it('оставляет прежнюю заметку, если сохранить новую не удалось', () => {
		mockMove.mockImplementation(() => {
			throw new Error('нет места');
		});

		expect(() => saveVoiceNote('p1', recorded)).toThrow('нет места');

		expect(getNote()).toEqual(oldNote);
		expect(deleteFile).not.toHaveBeenCalled();
	});
});
