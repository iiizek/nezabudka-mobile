import type { IPaymentSnapshot } from '../lib/payment.rows.utils';
import { createPaymentStorage } from './payment.persistence';
import { initialPaymentState, usePaymentStore } from './payment.store';
import type { PaymentValues } from './payment.types';

const mockStorage: { saved: IPaymentSnapshot; saves: IPaymentSnapshot[]; failNextSave: boolean; failLoad: boolean } = {
	saved: { payments: [], archived: [], history: [] },
	saves: [],
	failNextSave: false,
	failLoad: false,
};

jest.mock('@/shared/db/database', () => ({ openDatabase: jest.fn() }));

jest.mock('../api/payment.repository', () => ({
	loadPaymentSnapshot: async () => {
		if (mockStorage.failLoad) throw new Error('load failed');

		return mockStorage.saved;
	},
	savePaymentSnapshot: async (_db: unknown, snapshot: IPaymentSnapshot) => {
		await Promise.resolve();

		if (mockStorage.failNextSave) {
			mockStorage.failNextSave = false;

			throw new Error('save failed');
		}

		mockStorage.saves.push(snapshot);
		mockStorage.saved = snapshot;
	},
}));

const values: PaymentValues = {
	name: 'Кофе',
	amount: 24.9,
	currency: 'RUB',
	due: '2026-12-10',
	repeat: 'month',
	remindDays: 3,
	note: '',
};

const today = new Date('2026-12-02T10:00:00');
const fakeDb = {} as never;

async function flushWrites() {
	for (let i = 0; i < 20; i += 1) await Promise.resolve();
}

let storage = createPaymentStorage(async () => fakeDb);

beforeEach(() => {
	storage.dispose();
	mockStorage.saved = { payments: [], archived: [], history: [] };
	mockStorage.saves = [];
	mockStorage.failNextSave = false;
	mockStorage.failLoad = false;
	usePaymentStore.setState(initialPaymentState);
	storage = createPaymentStorage(async () => fakeDb);
	jest.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(() => {
	jest.restoreAllMocks();
});

describe('хранение платежей', () => {
	it('не пишет в базу после загрузки данных', async () => {
		await storage.init();
		await flushWrites();

		expect(mockStorage.saves).toHaveLength(0);
	});

	it('не пишет в базу, пока данные читаются', async () => {
		const pendingOpen = createPaymentStorage(() => new Promise(() => {}));
		void pendingOpen.init();
		usePaymentStore.getState().addPayment(values);
		await flushWrites();

		expect(mockStorage.saves).toHaveLength(0);
	});

	it('пишет снимок после действия стора', async () => {
		await storage.init();
		const id = usePaymentStore.getState().addPayment(values);
		await flushWrites();

		expect(mockStorage.saved.payments.map((payment) => payment.id)).toEqual([id]);
	});

	it('две быстрые оплаты дают конечное состояние обеих', async () => {
		await storage.init();
		const first = usePaymentStore.getState().addPayment(values);
		const second = usePaymentStore.getState().addPayment({ ...values, name: 'Сервер' });
		usePaymentStore.getState().markPaid(first, today);
		usePaymentStore.getState().markPaid(second, today);
		await flushWrites();

		expect(mockStorage.saved.history).toHaveLength(2);
		expect(mockStorage.saved.payments.map((payment) => payment.due)).toEqual(['2027-01-10', '2027-01-10']);
	});

	it('сбой записи не останавливает следующую запись', async () => {
		await storage.init();
		mockStorage.failNextSave = true;
		usePaymentStore.getState().addPayment(values);
		await flushWrites();
		usePaymentStore.getState().addPayment({ ...values, name: 'Сервер' });
		await flushWrites();

		expect(mockStorage.saved.payments).toHaveLength(2);
	});

	it('при сбое чтения изменения стора в базу не пишутся', async () => {
		mockStorage.failLoad = true;
		await storage.init();
		usePaymentStore.getState().addPayment(values);
		await flushWrites();

		expect(usePaymentStore.getState().payments).toHaveLength(1);
		expect(mockStorage.saves).toHaveLength(0);
	});

	it('повторный вызов init возвращает тот же промис', () => {
		expect(storage.init()).toBe(storage.init());
	});

	it('после перезапуска отмена оплаты разового платежа возвращает его из архива с прежним сроком', async () => {
		await storage.init();
		const id = usePaymentStore.getState().addPayment({ ...values, repeat: 'once' });
		const entryId = usePaymentStore.getState().markPaid(id, today) as string;
		await flushWrites();

		storage.dispose();
		usePaymentStore.setState(initialPaymentState);
		storage = createPaymentStorage(async () => fakeDb);
		await storage.init();
		expect(usePaymentStore.getState().payments).toEqual([]);
		usePaymentStore.getState().undoPaid(entryId);

		const state = usePaymentStore.getState();
		expect(state.payments.map((payment) => [payment.id, payment.due])).toEqual([[id, '2026-12-10']]);
		expect(state.archived).toEqual([]);
		expect(state.history).toEqual([]);
	});

	it('после перезапуска отмена оплаты месячного платежа возвращает прежний срок', async () => {
		await storage.init();
		const id = usePaymentStore.getState().addPayment(values);
		const entryId = usePaymentStore.getState().markPaid(id, today) as string;
		await flushWrites();

		storage.dispose();
		usePaymentStore.setState(initialPaymentState);
		storage = createPaymentStorage(async () => fakeDb);
		await storage.init();
		usePaymentStore.getState().undoPaid(entryId);

		expect(usePaymentStore.getState().payments[0].due).toBe('2026-12-10');
	});
});
