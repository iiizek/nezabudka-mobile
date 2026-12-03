import { initialPaymentState, type Payment, usePaymentStore } from '@/entities/payment';

import { startVoiceNotesCleanup, stopVoiceNotesCleanup } from './voice-notes.cleanup';
import { deleteNoteFile } from './voice-notes.files';
import { initialVoiceNotesState, useVoiceNotesStore } from './voice-notes.store';

jest.mock('@react-native-async-storage/async-storage', () =>
	jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

jest.mock('./voice-notes.files', () => ({
	deleteNoteFile: jest.fn(),
	persistRecording: jest.fn(),
}));

const mockDeleteFile = jest.mocked(deleteNoteFile);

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

const note = (id: string) => ({ uri: `file:///${id}.m4a`, durationMs: 4000 });

async function start() {
	startVoiceNotesCleanup();
	await new Promise<void>((resolve) => setImmediate(resolve));
}

beforeEach(() => {
	stopVoiceNotesCleanup();
	mockDeleteFile.mockReset();
	usePaymentStore.setState({ ...initialPaymentState, payments: [monthly, once] });

	useVoiceNotesStore.setState({
		...initialVoiceNotesState,
		notes: { p1: note('p1'), p2: note('p2') },
	});
});

afterAll(() => stopVoiceNotesCleanup());

describe('очистка голосовых заметок', () => {
	it('при запуске ничего не удаляет, даже если платежей ещё нет', async () => {
		usePaymentStore.setState({ ...initialPaymentState });

		await start();

		expect(Object.keys(useVoiceNotesStore.getState().notes)).toEqual(['p1', 'p2']);
		expect(mockDeleteFile).not.toHaveBeenCalled();
	});

	it('удаляет связь и файл заметки удалённого платежа', async () => {
		await start();

		usePaymentStore.getState().deletePayment('p1');

		expect(Object.keys(useVoiceNotesStore.getState().notes)).toEqual(['p2']);
		expect(mockDeleteFile).toHaveBeenCalledWith('file:///p1.m4a');
	});

	it('сохраняет заметку разового платежа, ушедшего в архив, и после отмены оплаты', async () => {
		await start();

		const entryId = usePaymentStore.getState().markPaid('p2', new Date('2026-12-02T10:00:00'));
		expect(useVoiceNotesStore.getState().notes.p2).toBeDefined();

		usePaymentStore.getState().undoPaid(entryId!);

		expect(useVoiceNotesStore.getState().notes.p2).toBeDefined();
		expect(mockDeleteFile).not.toHaveBeenCalled();
	});

	it('удаляет заметку, когда восстановление заменяет платежи данными без неё', async () => {
		await start();

		usePaymentStore.getState().restoreSnapshot({ payments: [monthly], archived: [], history: [] });

		expect(Object.keys(useVoiceNotesStore.getState().notes)).toEqual(['p1']);
		expect(mockDeleteFile).toHaveBeenCalledWith('file:///p2.m4a');
	});
});
