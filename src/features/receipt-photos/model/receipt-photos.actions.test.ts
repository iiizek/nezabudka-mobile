import { launchCameraAsync, requestCameraPermissionsAsync } from 'expo-image-picker';

import { deleteFile, moveToDocuments } from '@/shared/api/files.api';

import { takeReceiptPhoto } from './receipt-photos.actions';
import { useReceiptPhotosStore } from './receipt-photos.store';

jest.mock('expo-image-picker', () => ({ requestCameraPermissionsAsync: jest.fn(), launchCameraAsync: jest.fn() }));
jest.mock('@/shared/api/files.api', () => ({ deleteFile: jest.fn(), moveToDocuments: jest.fn() }));

const mockPermission = requestCameraPermissionsAsync as jest.Mock;
const mockCamera = jest.mocked(launchCameraAsync);
const mockMove = jest.mocked(moveToDocuments);

const oldPhoto = { uri: 'file:///receipts/old.jpg', addedAt: 1000 };

const getPhoto = () => useReceiptPhotosStore.getState().photos.p1;

beforeEach(() => {
	jest.resetAllMocks();
	mockPermission.mockResolvedValue({ granted: true });

	mockCamera.mockResolvedValue({
		canceled: false,
		assets: [{ uri: 'file:///cache/new.jpg', width: 100, height: 100 }],
	});

	mockMove.mockReturnValue('file:///receipts/new.jpg');
	useReceiptPhotosStore.setState({ photos: { p1: oldPhoto } });
});

describe('съёмка чека', () => {
	it('заменяет прежнее фото и удаляет его файл', async () => {
		expect(await takeReceiptPhoto('p1')).toBe(true);

		expect(getPhoto().uri).toBe('file:///receipts/new.jpg');
		expect(deleteFile).toHaveBeenCalledWith(oldPhoto.uri);
	});

	it('оставляет прежнее фото, если новое не удалось сохранить', async () => {
		mockMove.mockImplementation(() => {
			throw new Error('нет места');
		});

		await expect(takeReceiptPhoto('p1')).rejects.toThrow('нет места');

		expect(getPhoto()).toEqual(oldPhoto);
		expect(deleteFile).not.toHaveBeenCalled();
	});

	it('ничего не меняет, если закрыть камеру без снимка', async () => {
		mockCamera.mockResolvedValue({ canceled: true, assets: null });

		await takeReceiptPhoto('p1');

		expect(getPhoto()).toEqual(oldPhoto);
	});

	it('без доступа не открывает камеру', async () => {
		mockPermission.mockResolvedValue({ granted: false });

		expect(await takeReceiptPhoto('p1')).toBe(false);
		expect(mockCamera).not.toHaveBeenCalled();
	});
});
