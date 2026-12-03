import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { createSafeStorage } from '@/shared/lib/persist.utils';

/** Фото чека: файл на телефоне и время добавления в миллисекундах. */
interface IReceiptPhoto {
	uri: string;
	addedAt: number;
}

interface IReceiptPhotosState {
	/** Фото по идентификатору платежа. */
	photos: Record<string, IReceiptPhoto>;
}

interface IReceiptPhotosActions {
	setPhoto: (paymentId: string, photo: IReceiptPhoto) => void;
	removePhoto: (paymentId: string) => void;
}

export const useReceiptPhotosStore = create<IReceiptPhotosState & IReceiptPhotosActions>()(
	persist(
		(set) => ({
			photos: {},

			setPhoto: (paymentId, photo) => set((state) => ({ photos: { ...state.photos, [paymentId]: photo } })),

			removePhoto: (paymentId) =>
				set((state) => {
					const { [paymentId]: _removed, ...rest } = state.photos;

					return { photos: rest };
				}),
		}),
		{
			name: 'receipt-photos',
			version: 1,
			storage: createSafeStorage<IReceiptPhotosState>(),
			partialize: ({ photos }) => ({ photos }),
		}
	)
);
