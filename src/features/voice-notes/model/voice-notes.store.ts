import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { createSafeStorage } from '@/shared/lib/persist.utils';

import type { IVoiceNote } from '../lib/voice-note.utils';

interface IVoiceNotesState {
	/** Заметки по идентификатору платежа. */
	notes: Record<string, IVoiceNote>;
}

interface IVoiceNotesActions {
	setNote: (paymentId: string, note: IVoiceNote) => void;
	removeNote: (paymentId: string) => void;
}

export const useVoiceNotesStore = create<IVoiceNotesState & IVoiceNotesActions>()(
	persist(
		(set) => ({
			notes: {},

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
			storage: createSafeStorage<IVoiceNotesState>(),
			partialize: ({ notes }) => ({ notes }),
		}
	)
);
