import AsyncStorage from '@react-native-async-storage/async-storage';
import type { StateStorage } from 'zustand/middleware';

/** Хранилище для `persist`: ошибка AsyncStorage не должна оставлять гидрацию незавершённой. */
export const safeStorage: StateStorage = {
	getItem: async (name) => {
		try {
			return await AsyncStorage.getItem(name);
		} catch {
			return null;
		}
	},
	setItem: async (name, value) => {
		try {
			await AsyncStorage.setItem(name, value);
		} catch {
			// Значение останется в памяти до конца сессии.
		}
	},
	removeItem: async (name) => {
		try {
			await AsyncStorage.removeItem(name);
		} catch {
			// Удалять нечего.
		}
	},
};
