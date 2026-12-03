import { usePaymentStore } from '@/entities/payment';

import { findOrphanedNoteIds } from '../lib/voice-note.utils';
import { deleteNoteFile } from './voice-notes.files';
import { useVoiceNotesStore, waitForVoiceNotesHydration } from './voice-notes.store';

function removeOrphans() {
	const { payments, archived } = usePaymentStore.getState();
	const { notes, removeNote } = useVoiceNotesStore.getState();

	for (const id of findOrphanedNoteIds(Object.keys(notes), payments, archived)) {
		deleteNoteFile(notes[id].uri);
		removeNote(id);
	}
}

let stopWatching: (() => void) | null = null;
let startToken = 0;

/** Удаляет заметки платежей, которые исчезли совсем; повторный вызов ничего не делает. */
export function startVoiceNotesCleanup() {
	if (stopWatching) return;

	startToken += 1;
	const token = startToken;
	stopWatching = () => undefined;

	void waitForVoiceNotesHydration().then(() => {
		if (token !== startToken) return;

		// Подписка берёт текущие списки как исходные: загрузка из базы при запуске идёт до неё и ничего не удаляет.
		let prevPayments = usePaymentStore.getState().payments;
		let prevArchived = usePaymentStore.getState().archived;

		stopWatching = usePaymentStore.subscribe((state) => {
			if (state.payments === prevPayments && state.archived === prevArchived) return;

			prevPayments = state.payments;
			prevArchived = state.archived;
			removeOrphans();
		});
	});
}

/** Снимает подписку на платежи; нужна тестам, приложение её не вызывает. */
export function stopVoiceNotesCleanup() {
	startToken += 1;
	stopWatching?.();
	stopWatching = null;
}
