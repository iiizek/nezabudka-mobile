import { useEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';
import { AudioModule, RecordingPresets, setAudioModeAsync, useAudioRecorder, useAudioRecorderState } from 'expo-audio';

import { type IVoiceNote, MAX_VOICE_NOTE_MS } from '@/features/voice-notes';
import { i18n } from '@/shared/i18n';

/** Записывает голос через микрофон; по остановке или на пределе длины отдаёт файл записи и длительность. */
export function useVoiceRecorder(onRecorded: (note: IVoiceNote) => void) {
	const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
	const state = useAudioRecorderState(recorder, 200);
	const [recording, setRecording] = useState(false);
	const [starting, setStarting] = useState(false);
	const startLock = useRef(false);
	const active = useRef(false);

	async function start() {
		// Состояние обновляется после рендера, поэтому второе нажатие ловит флаг в ref.
		if (startLock.current || active.current) return;

		startLock.current = true;
		setStarting(true);

		try {
			const permission = await AudioModule.requestRecordingPermissionsAsync();

			if (!permission.granted) {
				Alert.alert(i18n.t('voiceNote.deniedTitle'), i18n.t('voiceNote.deniedMessage'));

				return;
			}

			await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
			await recorder.prepareToRecordAsync();
			recorder.record();
			active.current = true;
			setRecording(true);
		} catch (error) {
			console.warn('Не удалось начать запись', error);
			Alert.alert(i18n.t('voiceNote.recordError'));
		} finally {
			startLock.current = false;
			setStarting(false);
		}
	}

	async function stop() {
		if (!active.current) return;

		active.current = false;
		const durationMs = Math.min(recorder.getStatus().durationMillis, MAX_VOICE_NOTE_MS);
		setRecording(false);

		try {
			await recorder.stop();
			await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });

			if (recorder.uri && durationMs > 0) onRecorded({ uri: recorder.uri, durationMs });
		} catch (error) {
			console.warn('Не удалось остановить запись', error);
			Alert.alert(i18n.t('voiceNote.recordError'));
		}
	}

	useEffect(() => {
		if (recording && state.durationMillis >= MAX_VOICE_NOTE_MS) void stop();
	});

	useEffect(
		() => () => {
			if (!active.current) return;

			active.current = false;

			// Запись без сохранения: ресурсы recorder освобождает сам хук.
			try {
				void recorder.stop().catch(() => undefined);
			} catch {
				// Рекордер уже освобождён.
			}
		},
		[recorder]
	);

	const elapsedMs = recording ? Math.min(state.durationMillis, MAX_VOICE_NOTE_MS) : 0;

	return { recording, starting, elapsedMs, start, stop };
}
