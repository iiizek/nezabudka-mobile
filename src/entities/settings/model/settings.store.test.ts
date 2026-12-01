import AsyncStorage from '@react-native-async-storage/async-storage';

import { initialSettingsState, useSettingsStore } from './settings.store';

jest.mock('@react-native-async-storage/async-storage', () =>
	jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

beforeEach(async () => {
	await AsyncStorage.clear();
	useSettingsStore.setState(initialSettingsState);
});

describe('settings store', () => {
	it('по умолчанию режим «Авто»', () => {
		expect(useSettingsStore.getState().themeMode).toBe('auto');
	});

	it('setThemeMode меняет режим', () => {
		useSettingsStore.getState().setThemeMode('dark');

		expect(useSettingsStore.getState().themeMode).toBe('dark');
	});

	it('читает сохранённый режим', async () => {
		await AsyncStorage.setItem('settings', JSON.stringify({ state: { themeMode: 'dark' }, version: 1 }));

		await useSettingsStore.persist.rehydrate();

		expect(useSettingsStore.getState().themeMode).toBe('dark');
	});

	it('неизвестное сохранённое значение читается как «Авто»', async () => {
		await AsyncStorage.setItem('settings', JSON.stringify({ state: { themeMode: 'sepia' }, version: 1 }));

		await useSettingsStore.persist.rehydrate();

		expect(useSettingsStore.getState().themeMode).toBe('auto');
	});

	it('при ошибке чтения остаётся «Авто» и гидрация завершается', async () => {
		jest.spyOn(AsyncStorage, 'getItem').mockRejectedValueOnce(new Error('disk'));

		await useSettingsStore.persist.rehydrate();

		expect(useSettingsStore.getState().themeMode).toBe('auto');
		expect(useSettingsStore.persist.hasHydrated()).toBe(true);
	});
});
