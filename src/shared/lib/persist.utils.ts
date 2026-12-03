import AsyncStorage from '@react-native-async-storage/async-storage';
import type { PersistStorage } from 'zustand/middleware';

/** Создаёт хранилище для `persist`: нечитаемое значение считается отсутствующим, иначе стор никогда не загрузится. */
export function createSafeStorage<T>(): PersistStorage<T> {
	return {
		getItem: async (name) => {
			try {
				return JSON.parse((await AsyncStorage.getItem(name)) ?? 'null');
			} catch (error) {
				console.warn(`Не удалось прочитать «${name}»`, error);

				return null;
			}
		},

		setItem: async (name, value) => {
			try {
				await AsyncStorage.setItem(name, JSON.stringify(value));
			} catch (error) {
				console.warn(`Не удалось сохранить «${name}»`, error);
			}
		},

		removeItem: (name) => AsyncStorage.removeItem(name),
	};
}

interface IPersistedStore {
	persist: {
		hasHydrated: () => boolean;
		onFinishHydration: (listener: () => void) => unknown;
	};
}

/** Ждёт, пока стор прочитает сохранённое на телефоне. */
export function waitForHydration({ persist }: IPersistedStore): Promise<void> {
	return new Promise((resolve) => {
		if (persist.hasHydrated()) resolve();
		else persist.onFinishHydration(() => resolve());
	});
}
