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

	it('по умолчанию язык не выбран', () => {
		expect(useSettingsStore.getState().language).toBeNull();
	});

	it('setLanguage меняет язык и сохраняет его', async () => {
		useSettingsStore.getState().setLanguage('en');
		await useSettingsStore.persist.rehydrate();

		expect(useSettingsStore.getState().language).toBe('en');
		expect(JSON.parse((await AsyncStorage.getItem('settings')) ?? '{}').state.language).toBe('en');
	});

	it('неизвестный сохранённый язык читается как «не выбран»', async () => {
		await AsyncStorage.setItem(
			'settings',
			JSON.stringify({ state: { themeMode: 'dark', language: 'de' }, version: 1 })
		);

		await useSettingsStore.persist.rehydrate();

		expect(useSettingsStore.getState().language).toBeNull();
		expect(useSettingsStore.getState().themeMode).toBe('dark');
	});

	it('старые настройки без поля языка читаются с прежней темой', async () => {
		await AsyncStorage.setItem('settings', JSON.stringify({ state: { themeMode: 'light' }, version: 1 }));

		await useSettingsStore.persist.rehydrate();

		expect(useSettingsStore.getState().language).toBeNull();
		expect(useSettingsStore.getState().themeMode).toBe('light');
	});

	it('сохранение языка не меняет тему', () => {
		useSettingsStore.getState().setThemeMode('dark');
		useSettingsStore.getState().setLanguage('ru');

		expect(useSettingsStore.getState().themeMode).toBe('dark');
	});

	it('уведомления по умолчанию выключены', () => {
		expect(useSettingsStore.getState().notificationsEnabled).toBe(false);
	});

	it('включение уведомлений сохраняется и читается', async () => {
		useSettingsStore.getState().setNotificationsEnabled(true);
		await useSettingsStore.persist.rehydrate();

		expect(useSettingsStore.getState().notificationsEnabled).toBe(true);
		expect(JSON.parse((await AsyncStorage.getItem('settings')) ?? '{}').state.notificationsEnabled).toBe(true);
	});

	it('не логическое значение флага и старая запись без поля читаются как выключено', async () => {
		await AsyncStorage.setItem('settings', JSON.stringify({ state: { notificationsEnabled: 'yes' }, version: 1 }));
		await useSettingsStore.persist.rehydrate();
		expect(useSettingsStore.getState().notificationsEnabled).toBe(false);

		useSettingsStore.setState({ notificationsEnabled: true });
		await AsyncStorage.setItem('settings', JSON.stringify({ state: { themeMode: 'dark' }, version: 1 }));
		await useSettingsStore.persist.rehydrate();
		expect(useSettingsStore.getState().notificationsEnabled).toBe(false);
	});

	it('смена флага уведомлений не меняет тему и язык', () => {
		useSettingsStore.getState().setThemeMode('dark');
		useSettingsStore.getState().setLanguage('en');
		useSettingsStore.getState().setNotificationsEnabled(true);

		expect(useSettingsStore.getState().themeMode).toBe('dark');
		expect(useSettingsStore.getState().language).toBe('en');
	});

	it('при ошибке чтения остаётся «Авто» и гидрация завершается', async () => {
		jest.spyOn(AsyncStorage, 'getItem').mockRejectedValueOnce(new Error('disk'));

		await useSettingsStore.persist.rehydrate();

		expect(useSettingsStore.getState().themeMode).toBe('auto');
		expect(useSettingsStore.persist.hasHydrated()).toBe(true);
	});
});
