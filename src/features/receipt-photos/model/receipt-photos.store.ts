import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { safeStorage } from '@/shared/lib/safe-storage';

import type { IReceiptPhoto } from '../lib/receipt-photo.utils';

interface IReceiptPhotosState {
	/** Фото по идентификатору платежа. */
	photos: Record<string, IReceiptPhoto>;
}

interface IReceiptPhotosActions {
	setPhoto: (paymentId: string, photo: IReceiptPhoto) => void;
	removePhoto: (paymentId: string) => void;
}

export const initialReceiptPhotosState: IReceiptPhotosState = { photos: {} };

function isReceiptPhoto(value: unknown): value is IReceiptPhoto {
	const photo = value as Partial<IReceiptPhoto> | null;

	return typeof photo?.uri === 'string' && typeof photo.addedAt === 'number';
}

function readPhotos(value: unknown): Record<string, IReceiptPhoto> {
	if (typeof value !== 'object' || value === null || Array.isArray(value)) return {};

	return Object.fromEntries(Object.entries(value).filter(([, photo]) => isReceiptPhoto(photo)));
}

export const useReceiptPhotosStore = create<IReceiptPhotosState & IReceiptPhotosActions>()(
	persist(
		(set) => ({
			...initialReceiptPhotosState,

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
			storage: createJSONStorage(() => safeStorage),
			partialize: (state) => ({ photos: state.photos }),
			merge: (persisted, current) => ({
				...current,
				photos: readPhotos((persisted as Partial<IReceiptPhotosState> | undefined)?.photos),
			}),
		}
	)
);

/** Ждёт, пока сохранённые фото будут прочитаны. */
export function waitForReceiptPhotosHydration(): Promise<void> {
	const { persist: api } = useReceiptPhotosStore;

	if (api.hasHydrated()) return Promise.resolve();

	return new Promise((resolve) => {
		const stop = api.onFinishHydration(() => {
			stop();
			resolve();
		});
	});
}
