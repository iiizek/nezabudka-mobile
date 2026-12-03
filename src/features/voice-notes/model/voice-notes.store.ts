import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { safeStorage } from '@/shared/lib/safe-storage';

import type { IVoiceNote } from '../lib/voice-note.utils';

interface IVoiceNotesState {
	/** Заметки по идентификатору платежа. */
	notes: Record<string, IVoiceNote>;
}

interface IVoiceNotesActions {
	setNote: (paymentId: string, note: IVoiceNote) => void;
	removeNote: (paymentId: string) => void;
}

export const initialVoiceNotesState: IVoiceNotesState = { notes: {} };

function isVoiceNote(value: unknown): value is IVoiceNote {
	const note = value as Partial<IVoiceNote> | null;

	return typeof note?.uri === 'string' && typeof note.durationMs === 'number';
}

function readNotes(value: unknown): Record<string, IVoiceNote> {
	if (typeof value !== 'object' || value === null || Array.isArray(value)) return {};

	return Object.fromEntries(Object.entries(value).filter(([, note]) => isVoiceNote(note)));
}

export const useVoiceNotesStore = create<IVoiceNotesState & IVoiceNotesActions>()(
	persist(
		(set) => ({
			...initialVoiceNotesState,

			setNote: (paymentId, note) => set((state) => ({ notes: { ...state.notes, [paymentId]: note } })),

			removeNote: (paymentId) =>
				set((state) => {
					const { [paymentId]: _removed, ...rest } = state.notes;

					return { notes: rest };
				}),
		}),
		{
			name: 'voice-notes',
			version: 1,
			storage: createJSONStorage(() => safeStorage),
			partialize: (state) => ({ notes: state.notes }),
			merge: (persisted, current) => ({
				...current,
				notes: readNotes((persisted as Partial<IVoiceNotesState> | undefined)?.notes),
			}),
		}
	)
);

/** Ждёт, пока сохранённые заметки будут прочитаны. */
export function waitForVoiceNotesHydration(): Promise<void> {
	const { persist: api } = useVoiceNotesStore;

	if (api.hasHydrated()) return Promise.resolve();

	return new Promise((resolve) => {
		const stop = api.onFinishHydration(() => {
			stop();
			resolve();
		});
	});
}
