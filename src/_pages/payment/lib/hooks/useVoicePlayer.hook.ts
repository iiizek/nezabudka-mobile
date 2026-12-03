import { useState } from 'react';
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';

import type { IVoiceNote } from '@/features/voice-notes';

/** Воспроизводит заметку: пуск, пауза, возврат в начало после конца; позиция и ошибка берутся из состояния плеера. */
export function useVoicePlayer(note: IVoiceNote) {
	const player = useAudioPlayer(note.uri);
	const status = useAudioPlayerStatus(player);
	const [failed, setFailed] = useState(false);

	async function toggle() {
		try {
			if (status.playing) {
				player.pause();

				return;
			}

			await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
			const atEnd = status.duration > 0 && status.currentTime >= status.duration - 0.1;

			if (atEnd) await player.seekTo(0);

			player.play();
			setFailed(false);
		} catch (error) {
			console.warn('Не удалось воспроизвести заметку', error);
			setFailed(true);
		}
	}

	const positionMs = Math.min(Math.round(status.currentTime * 1000), note.durationMs);

	return {
		playing: status.playing,
		positionMs,
		progress: note.durationMs > 0 ? positionMs / note.durationMs : 0,
		failed: failed || status.error != null,
		toggle,
	};
}
