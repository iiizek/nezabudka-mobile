import { type Payment, usePaymentStore } from '@/entities/payment';
import { deleteFile } from '@/shared/api/files.api';

import { startReceiptPhotosCleanup } from './receipt-photos.cleanup';
import { useReceiptPhotosStore } from './receipt-photos.store';

jest.mock('expo-image-picker', () => ({}));
jest.mock('@/shared/api/files.api', () => ({ deleteFile: jest.fn() }));

const rent: Payment = {
	id: 'rent',
	name: 'Аренда',
	amount: 85000,
	currency: 'RUB',
	due: '2026-12-22',
	repeat: 'month',
	remindDays: 3,
	note: '',
};

const tax: Payment = { ...rent, id: 'tax', name: 'Налог', repeat: 'once' };

const photos = {
	rent: { uri: 'file:///rent.jpg', addedAt: 1000 },
	tax: { uri: 'file:///tax.jpg', addedAt: 1000 },
};

let stop: () => void;

beforeEach(() => {
	jest.mocked(deleteFile).mockReset();
	usePaymentStore.setState({ ...usePaymentStore.getInitialState(), payments: [rent, tax] });
	useReceiptPhotosStore.setState({ photos });
	stop = startReceiptPhotosCleanup();
});

afterEach(() => stop());

describe('фото чека', () => {
	it('удаляется с телефона вместе с платежом', () => {
		usePaymentStore.getState().deletePayment('rent');

		expect(useReceiptPhotosStore.getState().photos).toEqual({ tax: photos.tax });
		expect(deleteFile).toHaveBeenCalledWith('file:///rent.jpg');
	});

	it('остаётся, когда разовый платёж уходит в архив и возвращается оттуда', () => {
		const entryId = usePaymentStore.getState().markPaid('tax', new Date(2026, 11, 2))!;
		usePaymentStore.getState().undoPaid(entryId);

		expect(useReceiptPhotosStore.getState().photos).toEqual(photos);
		expect(deleteFile).not.toHaveBeenCalled();
	});
});
