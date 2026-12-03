import { useSyncExternalStore } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { type AppLanguage, isAppLanguage } from '@/shared/i18n';
import { safeStorage } from '@/shared/lib/safe-storage';

import { type ThemeMode, themeModes } from './settings.types';

interface ISettingsState {
	themeMode: ThemeMode;
	/** Язык, выбранный пользователем; `null`, пока не выбран и действует язык телефона. */
	language: AppLanguage | null;
	/** Включены ли уведомления о сроках платежей на этом телефоне. */
	notificationsEnabled: boolean;
}

interface ISettingsActions {
	setThemeMode: (mode: ThemeMode) => void;
	setLanguage: (language: AppLanguage) => void;
	setNotificationsEnabled: (enabled: boolean) => void;
}

export const initialSettingsState: ISettingsState = {
	themeMode: 'auto',
	language: null,
	notificationsEnabled: false,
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
			setNotificationsEnabled: (enabled) => set({ notificationsEnabled: enabled }),
		}),
		{
			name: 'settings',
			version: 1,
			storage: createJSONStorage(() => safeStorage),
			partialize: (state) => ({
				themeMode: state.themeMode,
				language: state.language,
				notificationsEnabled: state.notificationsEnabled,
			}),
			merge: (persisted, current) => {
				const saved = persisted as Partial<ISettingsState> | undefined;

				return {
					...current,
					themeMode: isThemeMode(saved?.themeMode) ? saved.themeMode : current.themeMode,
					language: isAppLanguage(saved?.language) ? saved.language : null,
					notificationsEnabled: saved?.notificationsEnabled === true,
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
