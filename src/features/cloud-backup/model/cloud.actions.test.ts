import { type Payment, usePaymentStore } from '@/entities/payment';
import { readBackupDocument, signInWithEmail, writeBackupDocument } from '@/shared/api/firebase.api';

import { buildBackupDocument } from '../lib/backup.utils';
import { restoreBackup, saveBackup, signIn } from './cloud.actions';
import { useCloudStore } from './cloud.store';

jest.mock('@/shared/api/firebase.api', () => ({
	isCloudConfigured: () => true,
	readBackupDocument: jest.fn(),
	writeBackupDocument: jest.fn(),
	signInWithEmail: jest.fn(),
}));

const mockRead = jest.mocked(readBackupDocument);
const mockWrite = jest.mocked(writeBackupDocument);

const rent: Payment = {
	id: 'p1',
	name: 'Аренда',
	amount: 100,
	currency: 'RUB',
	due: '2026-12-01',
	repeat: 'month',
	remindDays: 3,
	note: '',
};

const coffee: Payment = { ...rent, id: 'p2', name: 'Кофе' };
const agree = () => Promise.resolve(true);
const refuse = () => Promise.resolve(false);

beforeEach(() => {
	jest.resetAllMocks();
	usePaymentStore.setState({ ...usePaymentStore.getInitialState(), payments: [rent] });
	useCloudStore.setState(useCloudStore.getInitialState());
	useCloudStore.getState().setUser({ uid: 'u1', email: 'ivan@mail.ru' });
});

it('при ошибке входа возвращает сообщение для экрана', async () => {
	jest.mocked(signInWithEmail).mockRejectedValue({ code: 'auth/invalid-credential' });

	expect(await signIn('ivan@mail.ru', 'secret1')).toEqual({ ok: false, message: 'Неверный email или пароль' });
});

describe('сохранение в облако', () => {
	it('записывает платежи и обновляет сведения о копии', async () => {
		expect(await saveBackup(refuse)).toMatchObject({ kind: 'saved', info: { paymentCount: 1 } });

		expect(mockWrite).toHaveBeenCalledWith(
			'u1',
			buildBackupDocument({ payments: [rent], archived: [], history: [] })
		);

		expect(useCloudStore.getState().backup).toMatchObject({ state: 'ready', paymentCount: 1 });
	});

	it('без подтверждения не заменяет копию пустым списком', async () => {
		usePaymentStore.setState({ payments: [] });

		expect(await saveBackup(refuse)).toEqual({ kind: 'cancelled' });
		expect(mockWrite).not.toHaveBeenCalled();
	});

	it('без связи объясняет ошибку и не считает копию сохранённой', async () => {
		mockWrite.mockRejectedValue({ code: 'cloud/timeout' });

		expect(await saveBackup(agree)).toEqual({
			kind: 'error',
			message: 'Нет связи с облаком. Проверьте интернет и попробуйте снова',
		});

		expect(useCloudStore.getState().backup).toEqual({ state: 'unknown' });
	});
});

describe('восстановление из облака', () => {
	const savedAt = new Date(2026, 10, 24);
	const data = buildBackupDocument({ payments: [coffee], archived: [], history: [] });

	it('после подтверждения заменяет платежи на телефоне', async () => {
		mockRead.mockResolvedValue({ savedAt, data });
		const confirmRestore = jest.fn(agree);

		expect(await restoreBackup(confirmRestore)).toEqual({ kind: 'restored' });
		expect(confirmRestore).toHaveBeenCalledWith({ savedAt, paymentCount: 1 });
		expect(usePaymentStore.getState().payments).toEqual([coffee]);
	});

	it('без подтверждения оставляет платежи как есть', async () => {
		mockRead.mockResolvedValue({ savedAt, data });

		expect(await restoreBackup(refuse)).toEqual({ kind: 'cancelled' });
		expect(usePaymentStore.getState().payments).toEqual([rent]);
	});

	it('не предлагает восстановить повреждённую копию', async () => {
		mockRead.mockResolvedValue({ savedAt, data: { ...data, version: 2 } });
		const confirmRestore = jest.fn(agree);

		expect(await restoreBackup(confirmRestore)).toEqual({ kind: 'corrupt' });
		expect(confirmRestore).not.toHaveBeenCalled();
		expect(usePaymentStore.getState().payments).toEqual([rent]);
	});
});
