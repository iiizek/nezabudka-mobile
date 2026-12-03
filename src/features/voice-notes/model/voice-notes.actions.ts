import { deleteFile, moveToDocuments } from '@/shared/api/files.api';

import type { IVoiceNote } from '../lib/voice-note.utils';
import { useVoiceNotesStore } from './voice-notes.store';

/** Сохраняет запись за платежом вместо прежней. */
export function saveVoiceNote(paymentId: string, recorded: IVoiceNote) {
	const uri = moveToDocuments(recorded.uri, 'voice-notes', `${paymentId}-${Date.now()}.m4a`);

	const { notes, setNote } = useVoiceNotesStore.getState();
	const previous = notes[paymentId];
	setNote(paymentId, { uri, durationMs: recorded.durationMs });

	if (previous) deleteFile(previous.uri);
}

/** Удаляет заметку платежа вместе с файлом. */
export function removeVoiceNote(paymentId: string) {
	const { notes, removeNote } = useVoiceNotesStore.getState();
	const note = notes[paymentId];

	if (!note) return;

	deleteFile(note.uri);
	removeNote(paymentId);
}
