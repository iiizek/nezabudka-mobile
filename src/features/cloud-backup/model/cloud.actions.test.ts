import { createDemoPayments, initialPaymentState, usePaymentStore } from '@/entities/payment';
import { readBackupDocument, signInWithEmail, writeBackupDocument } from '@/shared/api/firebase.api';

import { buildBackupDocument } from '../lib/backup.utils';
import { restoreBackup, saveBackup, signIn } from './cloud.actions';
import { initialCloudState, useCloudStore } from './cloud.store';

jest.mock('@/shared/api/firebase.api', () => ({
	isCloudConfigured: jest.fn(() => true),
	watchCloudUser: jest.fn(),
	readBackupDocument: jest.fn(),
	writeBackupDocument: jest.fn(),
	signInWithEmail: jest.fn(),
	signUpWithEmail: jest.fn(),
	signOutCloud: jest.fn(),
}));

const mockRead = jest.mocked(readBackupDocument);
const mockWrite = jest.mocked(writeBackupDocument);
const mockSignIn = jest.mocked(signInWithEmail);

const yes = () => Promise.resolve(true);
const no = () => Promise.resolve(false);
const demo = createDemoPayments(new Date(2026, 10, 24));

beforeEach(() => {
	usePaymentStore.setState(initialPaymentState);
	useCloudStore.setState({ ...initialCloudState, status: 'signedIn', uid: 'u1', email: 'a@b.ru' });
	mockRead.mockReset();
	mockWrite.mockReset();
	mockWrite.mockResolvedValue(undefined);
	mockSignIn.mockReset();
});

describe('signIn', () => {
	it('возвращает русское сообщение при ошибке', async () => {
		mockSignIn.mockRejectedValue({ code: 'auth/invalid-credential' });

		await expect(signIn('a@b.ru', 'secret1')).resolves.toEqual({ ok: false, message: 'Неверный email или пароль' });
	});

	it('возвращает успех', async () => {
		mockSignIn.mockResolvedValue(undefined);

		await expect(signIn('a@b.ru', 'secret1')).resolves.toEqual({ ok: true });
	});
});

describe('saveBackup', () => {
	it('пишет документ и обновляет сведения о копии', async () => {
		usePaymentStore.getState().restoreSnapshot({ payments: demo, archived: [], history: [] });

		const result = await saveBackup(yes);

		expect(result.kind).toBe('saved');

		expect(mockWrite).toHaveBeenCalledWith(
			'u1',
			buildBackupDocument({ payments: demo, archived: [], history: [] })
		);

		expect(useCloudStore.getState().backup).toMatchObject({ state: 'ready', paymentCount: demo.length });
	});

	it('не пишет пустой набор без подтверждения', async () => {
		const result = await saveBackup(no);

		expect(result).toEqual({ kind: 'cancelled' });
		expect(mockWrite).not.toHaveBeenCalled();
	});

	it('пишет пустой набор после подтверждения', async () => {
		const result = await saveBackup(yes);

		expect(result.kind).toBe('saved');
		expect(mockWrite).toHaveBeenCalledTimes(1);
		expect(useCloudStore.getState().backup).toMatchObject({ state: 'ready', paymentCount: 0 });
	});

	it('при отказе сети не меняет сведения о копии и сообщает об отсутствии связи', async () => {
		usePaymentStore.getState().restoreSnapshot({ payments: demo, archived: [], history: [] });
		mockWrite.mockRejectedValue({ code: 'cloud/timeout' });

		const result = await saveBackup(yes);

		expect(result).toMatchObject({ kind: 'offline' });
		expect(useCloudStore.getState().backup).toEqual({ state: 'unknown' });
	});

	it('при отказе правил даёт общую ошибку', async () => {
		usePaymentStore.getState().restoreSnapshot({ payments: demo, archived: [], history: [] });
		mockWrite.mockRejectedValue({ code: 'permission-denied' });

		await expect(saveBackup(yes)).resolves.toMatchObject({
			kind: 'error',
			message: 'Не удалось выполнить операцию. Попробуйте позже',
		});
	});

	it('игнорирует повторный вызов, пока идёт сохранение', async () => {
		usePaymentStore.getState().restoreSnapshot({ payments: demo, archived: [], history: [] });
		let finish: () => void = () => {};
		mockWrite.mockReturnValue(new Promise<void>((resolve) => (finish = resolve)));

		const first = saveBackup(yes);
		const second = await saveBackup(yes);
		finish();

		expect(second).toEqual({ kind: 'busy' });
		expect((await first).kind).toBe('saved');
		expect(mockWrite).toHaveBeenCalledTimes(1);
	});
});

describe('restoreBackup', () => {
	const cloudDocument = buildBackupDocument({
		payments: demo.slice(0, 2),
		archived: [],
		history: [],
	});

	beforeEach(() => {
		usePaymentStore.getState().restoreSnapshot({ payments: demo, archived: [], history: [] });
	});

	it('после подтверждения заменяет данные телефона копией', async () => {
		mockRead.mockResolvedValue({ savedAt: new Date(2026, 10, 24), data: cloudDocument });
		const confirm = jest.fn(yes);

		const result = await restoreBackup(confirm);

		expect(result).toEqual({ kind: 'restored', paymentCount: 2 });
		expect(confirm).toHaveBeenCalledWith({ savedAt: new Date(2026, 10, 24), paymentCount: 2 });
		expect(usePaymentStore.getState().payments).toEqual(demo.slice(0, 2));
	});

	it('при отказе в подтверждении не меняет данные', async () => {
		mockRead.mockResolvedValue({ savedAt: null, data: cloudDocument });

		const result = await restoreBackup(no);

		expect(result).toEqual({ kind: 'cancelled' });
		expect(usePaymentStore.getState().payments).toEqual(demo);
	});

	it('без копии не спрашивает подтверждение и не меняет данные', async () => {
		mockRead.mockResolvedValue(null);
		const confirm = jest.fn(yes);

		const result = await restoreBackup(confirm);

		expect(result).toEqual({ kind: 'none' });
		expect(confirm).not.toHaveBeenCalled();
		expect(usePaymentStore.getState().payments).toEqual(demo);
	});

	it('повреждённую копию не предлагает восстановить и не применяет', async () => {
		mockRead.mockResolvedValue({
			savedAt: null,
			data: { ...cloudDocument, payments: [{ ...demo[0], currency: 'GBP' }] },
		});

		const confirm = jest.fn(yes);

		const result = await restoreBackup(confirm);

		expect(result).toEqual({ kind: 'corrupt' });
		expect(confirm).not.toHaveBeenCalled();
		expect(usePaymentStore.getState().payments).toEqual(demo);
	});

	it('при ошибке сети не меняет данные', async () => {
		mockRead.mockRejectedValue({ code: 'cloud/timeout' });

		const result = await restoreBackup(yes);

		expect(result).toMatchObject({ kind: 'offline' });
		expect(usePaymentStore.getState().payments).toEqual(demo);
	});

	it('игнорирует повторный вызов, пока идёт восстановление', async () => {
		let finish: (value: null) => void = () => {};
		mockRead.mockReturnValue(new Promise((resolve) => (finish = resolve)));

		const first = restoreBackup(yes);
		const second = await restoreBackup(yes);
		finish(null);

		expect(second).toEqual({ kind: 'busy' });
		expect(await first).toEqual({ kind: 'none' });
		expect(mockRead).toHaveBeenCalledTimes(1);
	});
});
