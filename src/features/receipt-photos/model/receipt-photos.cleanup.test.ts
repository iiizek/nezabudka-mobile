import { initialPaymentState, type Payment, usePaymentStore } from '@/entities/payment';

import { startReceiptPhotosCleanup, stopReceiptPhotosCleanup } from './receipt-photos.cleanup';
import { deletePhotoFile } from './receipt-photos.files';
import { initialReceiptPhotosState, useReceiptPhotosStore } from './receipt-photos.store';

jest.mock('@react-native-async-storage/async-storage', () =>
	jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

jest.mock('./receipt-photos.files', () => ({
	deletePhotoFile: jest.fn(),
	persistPhoto: jest.fn(),
}));

const mockDeleteFile = jest.mocked(deletePhotoFile);

const monthly: Payment = {
	id: 'p1',
	name: 'Аренда офиса',
	amount: 85000,
	currency: 'RUB',
	due: '2026-12-22',
	repeat: 'month',
	remindDays: 3,
	note: '',
};

const once: Payment = { ...monthly, id: 'p2', name: 'Налог', repeat: 'once' };

const photo = (id: string) => ({ uri: `file:///${id}.jpg`, addedAt: 1000 });

async function start() {
	startReceiptPhotosCleanup();
	await new Promise<void>((resolve) => setImmediate(resolve));
}

beforeEach(() => {
	stopReceiptPhotosCleanup();
	mockDeleteFile.mockReset();
	usePaymentStore.setState({ ...initialPaymentState, payments: [monthly, once] });

	useReceiptPhotosStore.setState({
		...initialReceiptPhotosState,
		photos: { p1: photo('p1'), p2: photo('p2') },
	});
});

afterAll(() => stopReceiptPhotosCleanup());

describe('очистка фото чеков', () => {
	it('при запуске ничего не удаляет, даже если платежей ещё нет', async () => {
		usePaymentStore.setState({ ...initialPaymentState });

		await start();

		expect(Object.keys(useReceiptPhotosStore.getState().photos)).toEqual(['p1', 'p2']);
		expect(mockDeleteFile).not.toHaveBeenCalled();
	});

	it('удаляет связь и файл фото удалённого платежа', async () => {
		await start();

		usePaymentStore.getState().deletePayment('p1');

		expect(Object.keys(useReceiptPhotosStore.getState().photos)).toEqual(['p2']);
		expect(mockDeleteFile).toHaveBeenCalledWith('file:///p1.jpg');
	});

	it('сохраняет фото разового платежа, ушедшего в архив, и после отмены оплаты', async () => {
		await start();

		const entryId = usePaymentStore.getState().markPaid('p2', new Date('2026-12-02T10:00:00'));
		expect(useReceiptPhotosStore.getState().photos.p2).toBeDefined();

		usePaymentStore.getState().undoPaid(entryId!);

		expect(useReceiptPhotosStore.getState().photos.p2).toBeDefined();
		expect(mockDeleteFile).not.toHaveBeenCalled();
	});

	it('удаляет фото, когда восстановление заменяет платежи данными без него', async () => {
		await start();

		usePaymentStore.getState().restoreSnapshot({ payments: [monthly], archived: [], history: [] });

		expect(Object.keys(useReceiptPhotosStore.getState().photos)).toEqual(['p1']);
		expect(mockDeleteFile).toHaveBeenCalledWith('file:///p2.jpg');
	});

	it('снимает связь, даже если файл удалить не удалось', async () => {
		mockDeleteFile.mockImplementation(() => undefined);
		await start();

		expect(() => usePaymentStore.getState().deletePayment('p1')).not.toThrow();

		expect(useReceiptPhotosStore.getState().photos.p1).toBeUndefined();
	});
});
