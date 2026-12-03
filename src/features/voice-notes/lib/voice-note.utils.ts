/** Наибольшая длина голосовой заметки, мс. */
export const MAX_VOICE_NOTE_MS = 60_000;

/** Голосовая заметка платежа: файл на телефоне и его длина. */
export interface IVoiceNote {
	uri: string;
	durationMs: number;
}

/** Форматирует длину как `м:сс`, одинаково для всех языков. */
export function formatDuration(ms: number): string {
	const totalSeconds = Math.floor(Math.max(0, ms) / 1000);
	const seconds = String(totalSeconds % 60).padStart(2, '0');

	return `${Math.floor(totalSeconds / 60)}:${seconds}`;
}

/** Возвращает идентификаторы заметок, чьих платежей нет ни среди активных, ни среди архивных. */
export function findOrphanedNoteIds(
	noteIds: string[],
	payments: { id: string }[],
	archived: { id: string }[]
): string[] {
	const alive = new Set([...payments, ...archived].map((payment) => payment.id));

	return noteIds.filter((id) => !alive.has(id));
}
