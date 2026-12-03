import { type Payment, usePaymentStore } from '@/entities/payment';
import { pickTextFile, shareTextFile } from '@/shared/api/files.api';

import { buildBackupText } from '../lib/data-files.utils';
import { exportBackup, exportPaymentsCsv, importBackup } from './data-files.actions';

jest.mock('@/shared/api/files.api', () => ({ shareTextFile: jest.fn(), pickTextFile: jest.fn() }));
jest.mock('@/shared/api/firebase.api', () => ({ isCloudConfigured: () => false }));

const mockShare = jest.mocked(shareTextFile);
const mockPick = jest.mocked(pickTextFile);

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
const backupText = buildBackupText({ payments: [rent], archived: [], history: [] });

beforeEach(() => {
	jest.useFakeTimers().setSystemTime(new Date('2026-11-24T10:00:00'));
	jest.spyOn(console, 'warn').mockImplementation();
	usePaymentStore.setState({ ...usePaymentStore.getInitialState(), payments: [coffee] });
	mockShare.mockReset();
	mockPick.mockReset();
});

afterEach(() => jest.useRealTimers());

describe('экспорт', () => {
	it('без платежей не создаёт файл', async () => {
		usePaymentStore.setState({ payments: [] });

		expect(await exportPaymentsCsv()).toBe('empty');
		expect(await exportBackup()).toBe('empty');
		expect(mockShare).not.toHaveBeenCalled();
	});

	it('выгружает архив, даже если активных платежей не осталось', async () => {
		usePaymentStore.setState({ payments: [], archived: [coffee] });

		expect(await exportBackup()).toBe('shared');
	});

	it('передаёт таблицу и копию файлами с сегодняшней датой в имени', async () => {
		expect(await exportPaymentsCsv()).toBe('shared');
		expect(await exportBackup()).toBe('shared');

		expect(mockShare.mock.calls).toEqual([
			['nezabudka-payments-2026-11-24.csv', expect.stringContaining('Кофе;100'), 'text/csv'],
			['nezabudka-backup-2026-11-24.json', expect.stringContaining('"version": 1'), 'application/json'],
		]);
	});
});

describe('импорт', () => {
	it('после подтверждения заменяет платежи данными из файла', async () => {
		mockPick.mockResolvedValue(backupText);
		const confirmReplace = jest.fn().mockResolvedValue(true);

		expect(await importBackup(confirmReplace)).toBe('imported');
		expect(confirmReplace).toHaveBeenCalledWith(1);
		expect(usePaymentStore.getState().payments).toEqual([rent]);
	});

	it('без подтверждения оставляет платежи как есть', async () => {
		mockPick.mockResolvedValue(backupText);

		expect(await importBackup(() => Promise.resolve(false))).toBe('cancelled');
		expect(usePaymentStore.getState().payments).toEqual([coffee]);
	});

	it('не предлагает заменить платежи файлом, который не похож на копию', async () => {
		mockPick.mockResolvedValue('name;amount\r\nКофе;1');
		const confirmReplace = jest.fn();

		expect(await importBackup(confirmReplace)).toBe('invalid');
		expect(confirmReplace).not.toHaveBeenCalled();
		expect(usePaymentStore.getState().payments).toEqual([coffee]);
	});
});

it('сообщает, если файл не удалось передать или прочитать', async () => {
	mockShare.mockRejectedValue(new Error('нет приложения'));
	mockPick.mockRejectedValue(new Error('нет доступа'));

	expect(await exportBackup()).toBe('error');
	expect(await importBackup(jest.fn())).toBe('unreadable');
});
