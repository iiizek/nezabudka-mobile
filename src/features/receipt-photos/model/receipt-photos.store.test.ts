import AsyncStorage from '@react-native-async-storage/async-storage';

import { initialReceiptPhotosState, useReceiptPhotosStore } from './receipt-photos.store';

jest.mock('@react-native-async-storage/async-storage', () =>
	jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

const photo = { uri: 'file:///a.jpg', addedAt: 1000 };

beforeEach(async () => {
	await AsyncStorage.clear();
	useReceiptPhotosStore.setState(initialReceiptPhotosState);
});

describe('receipt-photos store', () => {
	it('setPhoto заменяет фото платежа, removePhoto стирает', () => {
		useReceiptPhotosStore.getState().setPhoto('p1', photo);
		useReceiptPhotosStore.getState().setPhoto('p1', { uri: 'file:///b.jpg', addedAt: 2000 });
		useReceiptPhotosStore.getState().setPhoto('p2', photo);
		useReceiptPhotosStore.getState().removePhoto('p2');

		expect(useReceiptPhotosStore.getState().photos).toEqual({ p1: { uri: 'file:///b.jpg', addedAt: 2000 } });
	});

	it('сохраняет фото и читает их при гидрации', async () => {
		useReceiptPhotosStore.getState().setPhoto('p1', photo);
		await new Promise((resolve) => setTimeout(resolve, 0));
		const saved = JSON.parse((await AsyncStorage.getItem('receipt-photos')) ?? '{}');

		await useReceiptPhotosStore.persist.rehydrate();

		expect(saved.state.photos).toEqual({ p1: photo });
		expect(useReceiptPhotosStore.getState().photos).toEqual({ p1: photo });
	});

	it('повреждённые данные читаются как пустые', async () => {
		await AsyncStorage.setItem(
			'receipt-photos',
			JSON.stringify({ state: { photos: { p1: { uri: 5 } } }, version: 1 })
		);

		await useReceiptPhotosStore.persist.rehydrate();

		expect(useReceiptPhotosStore.getState().photos).toEqual({});
	});
});
