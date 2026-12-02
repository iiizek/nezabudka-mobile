import { useSyncExternalStore } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { isAppLanguage, type AppLanguage } from '@/shared/i18n';
import { safeStorage } from '@/shared/lib/safe-storage';

import { themeModes, type ThemeMode } from './settings.types';

interface ISettingsState {
	themeMode: ThemeMode;
	/** Язык, выбранный пользователем; `null`, пока не выбран и действует язык телефона. */
	language: AppLanguage | null;
}

interface ISettingsActions {
	setThemeMode: (mode: ThemeMode) => void;
	setLanguage: (language: AppLanguage) => void;
}

export const initialSettingsState: ISettingsState = {
	themeMode: 'auto',
	language: null,
};

function isThemeMode(value: unknown): value is ThemeMode {
	return themeModes.some((mode) => mode === value);
}

export const useSettingsStore = create<ISettingsState & ISettingsActions>()(
	persist(
		(set) => ({
			...initialSettingsState,
			setThemeMode: (mode) => set({ themeMode: mode }),
			setLanguage: (language) => set({ language }),
		}),
		{
			name: 'settings',
			version: 1,
			storage: createJSONStorage(() => safeStorage),
			partialize: (state) => ({ themeMode: state.themeMode, language: state.language }),
			merge: (persisted, current) => {
				const saved = persisted as Partial<ISettingsState> | undefined;
				return {
					...current,
					themeMode: isThemeMode(saved?.themeMode) ? saved.themeMode : current.themeMode,
					language: isAppLanguage(saved?.language) ? saved.language : null,
				};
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
