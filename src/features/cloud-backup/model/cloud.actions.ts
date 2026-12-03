import { getPaymentSnapshot, isSnapshotEmpty, usePaymentStore } from '@/entities/payment';
import {
	readBackupDocument,
	signInWithEmail,
	signOutCloud,
	signUpWithEmail,
	writeBackupDocument,
} from '@/shared/api/firebase.api';

import { buildBackupDocument, getBackupInfo, type IBackupInfo, parseBackupDocument } from '../lib/backup.utils';
import { describeCloudError } from '../lib/cloud-errors.utils';
import { useCloudStore } from './cloud.store';

type AuthResult = { ok: true } | { ok: false; message: string };

type SaveResult = { kind: 'saved'; info: IBackupInfo } | { kind: 'cancelled' } | { kind: 'error'; message: string };

type RestoreResult = { kind: 'restored' | 'none' | 'cancelled' | 'corrupt' } | { kind: 'error'; message: string };

async function runAuth(action: () => Promise<void>): Promise<AuthResult> {
	try {
		await action();

		return { ok: true };
	} catch (error) {
		return { ok: false, message: describeCloudError(error, 'auth') };
	}
}

export function signIn(email: string, password: string) {
	return runAuth(() => signInWithEmail(email, password));
}

/** Создаёт аккаунт; после успеха пользователь уже вошёл. */
export function signUp(email: string, password: string) {
	return runAuth(() => signUpWithEmail(email, password));
}

/** Выходит из аккаунта; данные на телефоне остаются. */
export function signOut() {
	return runAuth(signOutCloud);
}

/** Сохраняет платежи в облако; пустой список — только после подтверждения, чтобы не затереть копию случайно. */
export async function saveBackup(confirmEmpty: () => Promise<boolean>): Promise<SaveResult> {
	const { uid } = useCloudStore.getState();
	const snapshot = getPaymentSnapshot();

	if (!uid || (isSnapshotEmpty(snapshot) && !(await confirmEmpty()))) return { kind: 'cancelled' };

	try {
		await writeBackupDocument(uid, buildBackupDocument(snapshot));
	} catch (error) {
		return { kind: 'error', message: describeCloudError(error, 'backup') };
	}

	const info = { savedAt: new Date(), paymentCount: snapshot.payments.length };

	// Пока копия записывалась, пользователь мог выйти или сменить аккаунт.
	if (useCloudStore.getState().uid === uid) useCloudStore.getState().setBackup({ state: 'ready', ...info });

	return { kind: 'saved', info };
}

/** Заменяет платежи на телефоне данными из облака после подтверждения. */
export async function restoreBackup(confirmRestore: (info: IBackupInfo) => Promise<boolean>): Promise<RestoreResult> {
	const { uid } = useCloudStore.getState();

	if (!uid) return { kind: 'cancelled' };

	try {
		const record = await readBackupDocument(uid);

		if (!record) return { kind: 'none' };

		const snapshot = parseBackupDocument(record.data);

		if (!snapshot) return { kind: 'corrupt' };

		if (!(await confirmRestore(getBackupInfo(record)))) return { kind: 'cancelled' };

		usePaymentStore.getState().restoreSnapshot(snapshot);

		return { kind: 'restored' };
	} catch (error) {
		return { kind: 'error', message: describeCloudError(error, 'backup') };
	}
}
