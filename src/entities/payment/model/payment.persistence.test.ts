import type { IPaymentSnapshot, PaymentValues } from './payment.types';

const emptySnapshot: IPaymentSnapshot = { payments: [], archived: [], history: [] };
const mockDisk = { snapshot: emptySnapshot, readable: true, full: false, writing: false };

jest.mock('@/shared/db/database', () => ({ openDatabase: () => Promise.resolve({}) }));

jest.mock('../api/payment.repository', () => ({
	loadPaymentSnapshot: async () => {
		if (!mockDisk.readable) throw new Error('база не читается');

		return mockDisk.snapshot;
	},

	savePaymentSnapshot: async (_db: unknown, snapshot: IPaymentSnapshot) => {
		if (mockDisk.full) throw new Error('нет места');

		// Так SQLite отвечает на второе сохранение, начатое до конца первого.
		if (mockDisk.writing) throw new Error('cannot start a transaction within a transaction');

		mockDisk.writing = true;
		await Promise.resolve();
		mockDisk.snapshot = snapshot;
		mockDisk.writing = false;
	},
}));

const rent: PaymentValues = {
	name: 'Аренда',
	amount: 100,
	currency: 'RUB',
	due: '2026-12-10',
	repeat: 'month',
	remindDays: 3,
	note: '',
};

const today = new Date(2026, 11, 2);

/** Запускает приложение заново: в памяти пусто, на диске осталось сохранённое. */
async function launchApp() {
	jest.resetModules();
	const { initPaymentStorage } = jest.requireActual<typeof import('./payment.persistence')>('./payment.persistence');
	const { usePaymentStore } = jest.requireActual<typeof import('./payment.store')>('./payment.store');

	return { loaded: await initPaymentStorage(), getState: usePaymentStore.getState };
}

const waitForSaves = () => new Promise<void>((resolve) => setImmediate(resolve));

beforeEach(() => {
	Object.assign(mockDisk, { snapshot: emptySnapshot, readable: true, full: false, writing: false });
	jest.spyOn(console, 'warn').mockImplementation();
});

describe('сохранение платежей', () => {
	it('сохраняет обе оплаты, даже если отметить их сразу друг за другом', async () => {
		const { getState } = await launchApp();
		const firstId = getState().addPayment(rent);
		const secondId = getState().addPayment(rent);

		getState().markPaid(firstId, today);
		getState().markPaid(secondId, today);
		await waitForSaves();

		expect(mockDisk.snapshot.payments.map(({ due }) => due)).toEqual(['2027-01-10', '2027-01-10']);
		expect(mockDisk.snapshot.history).toHaveLength(2);
	});

	it('после неудачной записи сохраняет всё при следующем изменении', async () => {
		const { getState } = await launchApp();

		mockDisk.full = true;
		getState().addPayment(rent);
		await waitForSaves();

		mockDisk.full = false;
		getState().addPayment(rent);
		await waitForSaves();

		expect(mockDisk.snapshot.payments).toHaveLength(2);
	});

	it('не затирает базу, если прочитать её не удалось', async () => {
		mockDisk.readable = false;
		const { loaded, getState } = await launchApp();

		getState().addPayment(rent);
		await waitForSaves();

		expect(loaded).toBe(false);
		expect(mockDisk.snapshot).toBe(emptySnapshot);
	});

	it('позволяет отменить оплату разового платежа после перезапуска', async () => {
		const firstLaunch = await launchApp();
		const id = firstLaunch.getState().addPayment({ ...rent, repeat: 'once' });
		const entryId = firstLaunch.getState().markPaid(id, today)!;
		await waitForSaves();

		const { loaded, getState } = await launchApp();
		getState().undoPaid(entryId);

		expect(loaded).toBe(true);
		expect(getState()).toMatchObject({ payments: [{ id, due: '2026-12-10' }], archived: [], history: [] });
	});
});
