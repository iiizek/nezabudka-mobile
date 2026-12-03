import { initialPaymentState, type IPaymentSnapshot, type Payment, usePaymentStore } from '@/entities/payment';
import { pickTextFile, shareTextFile } from '@/shared/api/files.api';

import { buildBackupText } from '../lib/data-files.utils';
import { exportBackup, exportPaymentsCsv, importBackup } from './data-files.actions';

jest.mock('@/shared/api/files.api', () => ({ shareTextFile: jest.fn(), pickTextFile: jest.fn() }));
jest.mock('@/shared/api/firebase.api', () => ({ isCloudConfigured: jest.fn(() => false) }));

const mockShare = jest.mocked(shareTextFile);
const mockPick = jest.mocked(pickTextFile);

const yes = () => Promise.resolve(true);
const no = () => Promise.resolve(false);

const rent: Payment = {
	id: 'p1',
	name: 'Аренда',
	amount: 100,
	currency: 'RUB',
	due: '2026-12-31',
	repeat: 'month',
	remindDays: 3,
	note: '',
};

const coffee: Payment = { ...rent, id: 'p2', name: 'Кофе' };

const fileSnapshot: IPaymentSnapshot = {
	payments: [rent],
	archived: [],
	history: [
		{ id: 'h1', paymentId: 'p1', paidOn: '2026-11-20', amount: 100, currency: 'RUB', previousDue: '2026-11-30' },
	],
};

beforeEach(() => {
	jest.useFakeTimers().setSystemTime(new Date('2026-11-24T10:00:00'));
	usePaymentStore.setState(initialPaymentState);
	mockShare.mockReset();
	mockShare.mockResolvedValue(undefined);
	mockPick.mockReset();
});

afterEach(() => jest.useRealTimers());

describe('экспорт', () => {
	it('без данных не создаёт файл', async () => {
		await expect(exportPaymentsCsv()).resolves.toEqual({ kind: 'empty' });
		await expect(exportBackup()).resolves.toEqual({ kind: 'empty' });

		expect(mockShare).not.toHaveBeenCalled();
	});

	it('передаёт CSV с именем и типом файла', async () => {
		usePaymentStore.setState({ payments: [rent] });

		await expect(exportPaymentsCsv()).resolves.toEqual({ kind: 'shared' });

		expect(mockShare).toHaveBeenCalledWith('nezabudka-payments-2026-11-24.csv', expect.any(String), 'text/csv');
	});

	it('передаёт резервную копию JSON', async () => {
		usePaymentStore.setState({ payments: [rent] });

		await exportBackup();

		expect(mockShare).toHaveBeenCalledWith(
			'nezabudka-backup-2026-11-24.json',
			expect.stringContaining('"version": 1'),
			'application/json'
		);
	});

	it('возвращает ошибку, если файл не передался', async () => {
		usePaymentStore.setState({ payments: [rent] });
		mockShare.mockRejectedValue(new Error('нет'));

		await expect(exportBackup()).resolves.toEqual({ kind: 'error' });
	});
});

describe('importBackup', () => {
	it('заменяет данные после подтверждения, без слияния', async () => {
		usePaymentStore.setState({ payments: [coffee] });
		mockPick.mockResolvedValue(buildBackupText(fileSnapshot));

		await expect(importBackup(yes)).resolves.toEqual({ kind: 'imported', paymentCount: 1 });

		expect(usePaymentStore.getState().payments).toEqual([rent]);
	});

	it('передаёт в подтверждение число платежей из файла', async () => {
		mockPick.mockResolvedValue(buildBackupText(fileSnapshot));
		const confirm = jest.fn(yes);

		await importBackup(confirm);

		expect(confirm).toHaveBeenCalledWith(1);
	});

	it('не меняет данные при отказе в подтверждении', async () => {
		usePaymentStore.setState({ payments: [coffee] });
		mockPick.mockResolvedValue(buildBackupText(fileSnapshot));

		await expect(importBackup(no)).resolves.toEqual({ kind: 'cancelled' });

		expect(usePaymentStore.getState().payments).toEqual([coffee]);
	});

	it('не спрашивает подтверждение и не меняет данные, если выбор файла закрыт', async () => {
		usePaymentStore.setState({ payments: [coffee] });
		mockPick.mockResolvedValue(null);
		const confirm = jest.fn(yes);

		await expect(importBackup(confirm)).resolves.toEqual({ kind: 'cancelled' });

		expect(confirm).not.toHaveBeenCalled();
		expect(usePaymentStore.getState().payments).toEqual([coffee]);
	});

	it('отклоняет непригодный файл без подтверждения', async () => {
		usePaymentStore.setState({ payments: [coffee] });
		mockPick.mockResolvedValue('name;amount\r\nКофе;1');
		const confirm = jest.fn(yes);

		await expect(importBackup(confirm)).resolves.toEqual({ kind: 'invalid' });

		expect(confirm).not.toHaveBeenCalled();
		expect(usePaymentStore.getState().payments).toEqual([coffee]);
	});

	it('сообщает о нечитаемом файле и не меняет данные', async () => {
		usePaymentStore.setState({ payments: [coffee] });
		mockPick.mockRejectedValue(new Error('нет доступа'));

		await expect(importBackup(yes)).resolves.toEqual({ kind: 'unreadable' });

		expect(usePaymentStore.getState().payments).toEqual([coffee]);
	});

	it('возвращает прежний срок при отмене оплаты записи из файла', async () => {
		mockPick.mockResolvedValue(buildBackupText(fileSnapshot));
		await importBackup(yes);

		usePaymentStore.getState().undoPaid('h1');

		expect(usePaymentStore.getState().payments[0].due).toBe('2026-11-30');
	});
});
