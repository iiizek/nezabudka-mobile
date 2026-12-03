import { useEffect, useEffectEvent, useState } from 'react';
import { Alert } from 'react-native';
import { AudioModule, RecordingPresets, setAudioModeAsync, useAudioRecorder, useAudioRecorderState } from 'expo-audio';

import { type IVoiceNote, MAX_VOICE_NOTE_MS } from '@/features/voice-notes';
import { i18n } from '@/shared/i18n';
import { useOperation } from '@/shared/lib/useOperation.hook';

const STATE_INTERVAL_MS = 200;

/** Записывает голос не дольше минуты и отдаёт готовую запись в `onRecorded`; при уходе с экрана запись пропадает. */
export function useVoiceRecorder(onRecorded: (note: IVoiceNote) => void) {
	const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
	const { durationMillis } = useAudioRecorderState(recorder, STATE_INTERVAL_MS);
	const [recording, setRecording] = useState(false);
	const { run } = useOperation<'stop'>();
	const limitReached = recording && durationMillis >= MAX_VOICE_NOTE_MS;

	async function start() {
		try {
			const { granted } = await AudioModule.requestRecordingPermissionsAsync();

			if (!granted) {
				Alert.alert(i18n.t('voiceNote.deniedTitle'), i18n.t('voiceNote.deniedMessage'));

				return;
			}

			await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
			await recorder.prepareToRecordAsync();
			recorder.record();
			setRecording(true);
		} catch (error) {
			console.warn('Не удалось начать запись', error);
			Alert.alert(i18n.t('voiceNote.recordError'));
		}
	}

	// Нажатие «Стоп» может совпасть с остановкой по времени, а сохранить запись нужно один раз.
	const stop = () =>
		run('stop', async () => {
			const durationMs = Math.min(recorder.getStatus().durationMillis, MAX_VOICE_NOTE_MS);

			try {
				await recorder.stop();
				await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });

				if (recorder.uri && durationMs > 0) onRecorded({ uri: recorder.uri, durationMs });
			} catch (error) {
				console.warn('Не удалось остановить запись', error);
				Alert.alert(i18n.t('voiceNote.recordError'));
			} finally {
				setRecording(false);
			}
		});

	const stopAtLimit = useEffectEvent(() => void stop());

	useEffect(() => {
		if (limitReached) stopAtLimit();
	}, [limitReached]);

	const elapsedMs = recording ? Math.min(durationMillis, MAX_VOICE_NOTE_MS) : 0;

	return { recording, elapsedMs, start, stop };
}
