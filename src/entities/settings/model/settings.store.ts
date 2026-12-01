import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';

import { themeModes, type ThemeMode } from './settings.types';

interface ISettingsState {
	themeMode: ThemeMode;
}

interface ISettingsActions {
	setThemeMode: (mode: ThemeMode) => void;
}

export const initialSettingsState: ISettingsState = {
	themeMode: 'auto',
};

// Ошибка хранилища не должна оставлять сплэш навсегда: zustand при ошибке чтения не завершает гидрацию.
const safeStorage: StateStorage = {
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
			// Настройка останется в памяти до конца сессии.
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

function isThemeMode(value: unknown): value is ThemeMode {
	return themeModes.some((mode) => mode === value);
}

export const useSettingsStore = create<ISettingsState & ISettingsActions>()(
	persist(
		(set) => ({
			...initialSettingsState,
			setThemeMode: (mode) => set({ themeMode: mode }),
		}),
		{
			name: 'settings',
			version: 1,
			storage: createJSONStorage(() => safeStorage),
			partialize: (state) => ({ themeMode: state.themeMode }),
			merge: (persisted, current) => {
				const saved = (persisted as Partial<ISettingsState> | undefined)?.themeMode;
				return { ...current, themeMode: isThemeMode(saved) ? saved : current.themeMode };
			},
		}
	)
);

/** Сообщает, прочитаны ли сохранённые настройки. */
export function useSettingsHydrated() {
	return useSyncExternalStore(
		(onChange) => useSettingsStore.persist.onFinishHydration(onChange),
		() => useSettingsStore.persist.hasHydrated()
	);
}
