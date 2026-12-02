import AsyncStorage from '@react-native-async-storage/async-storage';

import { initialVoiceNotesState, useVoiceNotesStore } from './voice-notes.store';

jest.mock('@react-native-async-storage/async-storage', () =>
	jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

const note = { uri: 'file:///a.m4a', durationMs: 4000 };

beforeEach(async () => {
	await AsyncStorage.clear();
	useVoiceNotesStore.setState(initialVoiceNotesState);
});

describe('voice-notes store', () => {
	it('setNote заменяет заметку платежа, removeNote стирает', () => {
		useVoiceNotesStore.getState().setNote('p1', note);
		useVoiceNotesStore.getState().setNote('p1', { uri: 'file:///b.m4a', durationMs: 1000 });
		useVoiceNotesStore.getState().setNote('p2', note);
		useVoiceNotesStore.getState().removeNote('p2');

		expect(useVoiceNotesStore.getState().notes).toEqual({ p1: { uri: 'file:///b.m4a', durationMs: 1000 } });
	});

	it('сохраняет заметки и читает их при гидрации', async () => {
		useVoiceNotesStore.getState().setNote('p1', note);
		await new Promise((resolve) => setTimeout(resolve, 0));
		const saved = JSON.parse((await AsyncStorage.getItem('voice-notes')) ?? '{}');

		await useVoiceNotesStore.persist.rehydrate();

		expect(saved.state.notes).toEqual({ p1: note });
		expect(useVoiceNotesStore.getState().notes).toEqual({ p1: note });
	});

	it('повреждённые данные читаются как пустые', async () => {
		await AsyncStorage.setItem('voice-notes', JSON.stringify({ state: { notes: { p1: { uri: 5 } } }, version: 1 }));

		await useVoiceNotesStore.persist.rehydrate();

		expect(useVoiceNotesStore.getState().notes).toEqual({});
	});
});
