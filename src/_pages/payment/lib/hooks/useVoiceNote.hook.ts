import { useRef } from 'react';
import { Alert } from 'react-native';

import { deleteNoteFile, type IVoiceNote, persistRecording, useVoiceNotesStore } from '@/features/voice-notes';
import { i18n } from '@/shared/i18n';

import { useVoiceRecorder } from './useVoiceRecorder.hook';

function confirm(title: string, message: string, action: string): Promise<boolean> {
	return new Promise((resolve) => {
		Alert.alert(
			title,
			message,
			[
				{ text: i18n.t('common.cancel'), style: 'cancel', onPress: () => resolve(false) },
				{ text: action, style: 'destructive', onPress: () => resolve(true) },
			],
			{ cancelable: true, onDismiss: () => resolve(false) }
		);
	});
}

/** Собирает работу с заметкой платежа: запись с подтверждением замены, сохранение и удаление. */
export function useVoiceNote(paymentId: string) {
	const note = useVoiceNotesStore((state) => state.notes[paymentId]);
	const asking = useRef(false);

	function save(recorded: IVoiceNote) {
		try {
			const stored = persistRecording(recorded.uri, paymentId);
			const { notes, setNote } = useVoiceNotesStore.getState();
			const previous = notes[paymentId];
			setNote(paymentId, { uri: stored, durationMs: recorded.durationMs });

			if (previous) deleteNoteFile(previous.uri);
		} catch (error) {
			console.warn('Не удалось сохранить голосовую заметку', error);
			Alert.alert(i18n.t('voiceNote.recordError'));
		} finally {
			deleteNoteFile(recorded.uri);
		}
	}

	const recorder = useVoiceRecorder(save);

	async function record() {
		if (asking.current) return;

		asking.current = true;

		try {
			const replace = note
				? await confirm(
						i18n.t('voiceNote.replaceTitle'),
						i18n.t('voiceNote.replaceMessage'),
						i18n.t('voiceNote.replace')
					)
				: true;

			if (replace) await recorder.start();
		} finally {
			asking.current = false;
		}
	}

	async function remove() {
		const current = useVoiceNotesStore.getState().notes[paymentId];

		if (!current) return;

		const agreed = await confirm(
			i18n.t('voiceNote.removeTitle'),
			i18n.t('voiceNote.removeMessage'),
			i18n.t('common.delete')
		);

		if (!agreed) return;

		deleteNoteFile(current.uri);
		useVoiceNotesStore.getState().removeNote(paymentId);
	}

	return {
		note,
		recording: recorder.recording,
		starting: recorder.starting,
		elapsedMs: recorder.elapsedMs,
		record,
		stop: recorder.stop,
		remove,
	};
}
