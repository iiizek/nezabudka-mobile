export const MAX_VOICE_NOTE_MS = 60_000;

export interface IVoiceNote {
	uri: string;
	durationMs: number;
}

/** Форматирует длительность как `м:сс`. */
export function formatDuration(ms: number): string {
	const totalSeconds = Math.floor(ms / 1000);
	const seconds = String(totalSeconds % 60).padStart(2, '0');

	return `${Math.floor(totalSeconds / 60)}:${seconds}`;
}
