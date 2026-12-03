import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { createSafeStorage, waitForHydration } from './persist.utils';

interface ISettings {
	theme: string;
}

/** Создаёт стор и ждёт, пока он прочитает сохранённое, как при запуске приложения. */
async function openStore() {
	const store = create<ISettings>()(
		persist(() => ({ theme: 'auto' }), { name: 'settings', storage: createSafeStorage<ISettings>() })
	);

	await waitForHydration(store);

	return store;
}

beforeEach(() => AsyncStorage.clear());

describe('настройки на телефоне', () => {
	it('сохраняются между запусками', async () => {
		const store = await openStore();
		store.setState({ theme: 'dark' });

		const reopened = await openStore();

		expect(reopened.getState().theme).toBe('dark');
	});

	it('если испорчены, не мешают запуску и заменяются значениями по умолчанию', async () => {
		jest.spyOn(console, 'warn').mockImplementation();
		await AsyncStorage.setItem('settings', '{"state":');

		const store = await openStore();

		expect(store.getState().theme).toBe('auto');
	});
});
