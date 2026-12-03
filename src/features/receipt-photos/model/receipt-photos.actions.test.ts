import * as ImagePicker from 'expo-image-picker';

import { pickReceiptPhoto, removeReceiptPhoto, takeReceiptPhoto } from './receipt-photos.actions';
import { deletePhotoFile, persistPhoto } from './receipt-photos.files';
import { initialReceiptPhotosState, useReceiptPhotosStore } from './receipt-photos.store';

jest.mock('@react-native-async-storage/async-storage', () =>
	jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

jest.mock('expo-image-picker', () => ({
	requestCameraPermissionsAsync: jest.fn(),
	launchCameraAsync: jest.fn(),
	launchImageLibraryAsync: jest.fn(),
}));

jest.mock('./receipt-photos.files', () => ({
	deletePhotoFile: jest.fn(),
	persistPhoto: jest.fn(),
}));

const mockPermission = jest.mocked(ImagePicker.requestCameraPermissionsAsync);
const mockCamera = jest.mocked(ImagePicker.launchCameraAsync);
const mockLibrary = jest.mocked(ImagePicker.launchImageLibraryAsync);
const mockPersist = jest.mocked(persistPhoto);
const mockDelete = jest.mocked(deletePhotoFile);

const previous = { uri: 'file:///old.jpg', addedAt: 1000 };
const picked = { canceled: false, assets: [{ uri: 'file:///cache/new.jpg' }] } as ImagePicker.ImagePickerResult;
const cancelled = { canceled: true, assets: null } as ImagePicker.ImagePickerResult;

function storedPhoto() {
	return useReceiptPhotosStore.getState().photos.p1;
}

beforeEach(() => {
	jest.resetAllMocks();
	jest.spyOn(console, 'warn').mockImplementation(() => undefined);
	mockPermission.mockResolvedValue({ granted: true } as ImagePicker.CameraPermissionResponse);
	mockPersist.mockReturnValue('file:///receipts/new.jpg');
	useReceiptPhotosStore.setState({ ...initialReceiptPhotosState, photos: { p1: previous } });
});

describe('действия с фото чека', () => {
	it('отказ в камере даёт denied и не открывает камеру', async () => {
		mockPermission.mockResolvedValue({ granted: false } as ImagePicker.CameraPermissionResponse);

		expect(await takeReceiptPhoto('p1')).toBe('denied');

		expect(mockCamera).not.toHaveBeenCalled();
		expect(storedPhoto()).toEqual(previous);
	});

	it('закрытие камеры без снимка оставляет прежнее фото', async () => {
		mockCamera.mockResolvedValue(cancelled);

		expect(await takeReceiptPhoto('p1')).toBe('cancelled');

		expect(storedPhoto()).toEqual(previous);
		expect(mockDelete).not.toHaveBeenCalled();
	});

	it('замена сохраняет новую связь и удаляет файл прежнего и кэшевую копию', async () => {
		mockCamera.mockResolvedValue(picked);

		expect(await takeReceiptPhoto('p1')).toBe('saved');

		expect(storedPhoto().uri).toBe('file:///receipts/new.jpg');
		expect(mockDelete).toHaveBeenCalledWith('file:///old.jpg');
		expect(mockDelete).toHaveBeenCalledWith('file:///cache/new.jpg');
	});

	it('сбой копирования оставляет прежнее фото и даёт failed', async () => {
		mockCamera.mockResolvedValue(picked);

		mockPersist.mockImplementation(() => {
			throw new Error('нет места');
		});

		expect(await takeReceiptPhoto('p1')).toBe('failed');

		expect(storedPhoto()).toEqual(previous);
		expect(mockDelete).not.toHaveBeenCalledWith('file:///old.jpg');
	});

	it('второй вызов во время первого не открывает второй пикер', async () => {
		let finish: (value: ImagePicker.ImagePickerResult) => void = () => undefined;
		mockCamera.mockReturnValue(new Promise((resolve) => (finish = resolve)));

		const first = takeReceiptPhoto('p1');
		const second = await takeReceiptPhoto('p1');
		await Promise.resolve();
		finish(cancelled);
		await first;

		expect(second).toBe('cancelled');
		expect(mockCamera).toHaveBeenCalledTimes(1);
	});

	it('выбор из галереи не запрашивает разрешение камеры и сохраняет фото', async () => {
		mockLibrary.mockResolvedValue(picked);

		expect(await pickReceiptPhoto('p1')).toBe('saved');

		expect(mockPermission).not.toHaveBeenCalled();
		expect(storedPhoto().uri).toBe('file:///receipts/new.jpg');
	});

	it('removeReceiptPhoto удаляет файл и связь', () => {
		removeReceiptPhoto('p1');

		expect(mockDelete).toHaveBeenCalledWith('file:///old.jpg');
		expect(storedPhoto()).toBeUndefined();
	});
});
