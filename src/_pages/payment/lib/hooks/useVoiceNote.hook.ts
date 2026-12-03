import { Alert } from 'react-native';

import { type IVoiceNote, removeVoiceNote, saveVoiceNote, useVoiceNotesStore } from '@/features/voice-notes';
import { i18n } from '@/shared/i18n';
import { confirmAction } from '@/shared/lib/confirm-action';
import { useOperation } from '@/shared/lib/useOperation.hook';

import { useVoiceRecorder } from './useVoiceRecorder.hook';

function confirmReplace() {
	return confirmAction({
		title: i18n.t('voiceNote.replaceTitle'),
		message: i18n.t('voiceNote.replaceMessage'),
		action: i18n.t('voiceNote.replace'),
	});
}

/** Записывает, заменяет и удаляет голосовую заметку платежа; замену и удаление подтверждает пользователь. */
export function useVoiceNote(paymentId: string) {
	const note = useVoiceNotesStore((s) => s.notes[paymentId]);
	const { operation, run } = useOperation<'start'>();
	const { recording, elapsedMs, start, stop } = useVoiceRecorder(save);

	function save(recorded: IVoiceNote) {
		try {
			saveVoiceNote(paymentId, recorded);
		} catch (error) {
			console.warn('Не удалось сохранить голосовую заметку', error);
			Alert.alert(i18n.t('voiceNote.recordError'));
		}
	}

	const record = () =>
		run('start', async () => {
			if (note && !(await confirmReplace())) return;

			await start();
		});

	async function remove() {
		const confirmed = await confirmAction({
			title: i18n.t('voiceNote.removeTitle'),
			message: i18n.t('voiceNote.removeMessage'),
			action: i18n.t('common.delete'),
		});

		if (confirmed) removeVoiceNote(paymentId);
	}

	return {
		note,
		recording,
		elapsedMs,
		starting: operation !== null,
		record,
		stop,
		remove,
	};
}
