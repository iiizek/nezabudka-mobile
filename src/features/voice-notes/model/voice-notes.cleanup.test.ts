import { type Payment, usePaymentStore } from '@/entities/payment';
import { deleteFile } from '@/shared/api/files.api';

import { startVoiceNotesCleanup } from './voice-notes.cleanup';
import { useVoiceNotesStore } from './voice-notes.store';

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

const notes = {
	rent: { uri: 'file:///rent.m4a', durationMs: 4000 },
	tax: { uri: 'file:///tax.m4a', durationMs: 4000 },
};

let stop: () => void;

beforeEach(() => {
	jest.mocked(deleteFile).mockReset();
	usePaymentStore.setState({ ...usePaymentStore.getInitialState(), payments: [rent, tax] });
	useVoiceNotesStore.setState({ notes });
	stop = startVoiceNotesCleanup();
});

afterEach(() => stop());

describe('голосовая заметка', () => {
	it('удаляется с телефона вместе с платежом', () => {
		usePaymentStore.getState().deletePayment('rent');

		expect(useVoiceNotesStore.getState().notes).toEqual({ tax: notes.tax });
		expect(deleteFile).toHaveBeenCalledWith('file:///rent.m4a');
	});

	it('остаётся, когда разовый платёж уходит в архив и возвращается оттуда', () => {
		const entryId = usePaymentStore.getState().markPaid('tax', new Date(2026, 11, 2))!;
		usePaymentStore.getState().undoPaid(entryId);

		expect(useVoiceNotesStore.getState().notes).toEqual(notes);
		expect(deleteFile).not.toHaveBeenCalled();
	});
});
