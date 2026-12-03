import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import type { AppLanguage } from '@/shared/i18n';
import { createSafeStorage } from '@/shared/lib/persist.utils';

import type { ThemeMode } from './settings.types';

interface ISettingsState {
	themeMode: ThemeMode;
	/** Язык, выбранный пользователем; `null`, пока действует язык телефона. */
	language: AppLanguage | null;
	notificationsEnabled: boolean;
}

interface ISettingsActions {
	setThemeMode: (mode: ThemeMode) => void;
	setLanguage: (language: AppLanguage) => void;
	setNotificationsEnabled: (enabled: boolean) => void;
}

export const useSettingsStore = create<ISettingsState & ISettingsActions>()(
	persist(
		(set) => ({
			themeMode: 'auto',
			language: null,
			notificationsEnabled: false,

			setThemeMode: (themeMode) => set({ themeMode }),

			setLanguage: (language) => set({ language }),

			setNotificationsEnabled: (notificationsEnabled) => set({ notificationsEnabled }),
		}),
		{
			name: 'settings',
			version: 1,
			storage: createSafeStorage<ISettingsState>(),
			partialize: ({ themeMode, language, notificationsEnabled }) => ({
				themeMode,
				language,
				notificationsEnabled,
			}),
		}
	)
);
