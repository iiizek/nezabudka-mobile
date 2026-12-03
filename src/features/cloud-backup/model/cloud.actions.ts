import { usePaymentStore } from '@/entities/payment';
import {
	readBackupDocument,
	signInWithEmail,
	signOutCloud,
	signUpWithEmail,
	writeBackupDocument,
} from '@/shared/api/firebase.api';

import { buildBackupDocument, getBackupInfo, type IBackupInfo, parseBackupDocument } from '../lib/backup.utils';
import { describeCloudError, isOfflineError } from '../lib/cloud-errors.utils';
import { useCloudStore } from './cloud.store';

/** Итог входа, регистрации или выхода: либо успех, либо сообщение для экрана. */
export type AuthResult = { ok: true } | { ok: false; message: string };

export type SaveResult =
	| { kind: 'saved'; info: IBackupInfo }
	| { kind: 'cancelled' | 'busy' }
	| { kind: 'offline' | 'error'; message: string };

export type RestoreResult =
	| { kind: 'restored'; paymentCount: number }
	| { kind: 'none' | 'cancelled' | 'corrupt' | 'busy' }
	| { kind: 'offline' | 'error'; message: string };

async function runAuth(action: () => Promise<void>): Promise<AuthResult> {
	try {
		await action();

		return { ok: true };
	} catch (error) {
		return { ok: false, message: describeCloudError(error, 'auth') };
	}
}

/** Входит по email и паролю. */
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

let backupBusy = false;

function failure(error: unknown) {
	return { kind: isOfflineError(error) ? 'offline' : 'error', message: describeCloudError(error, 'backup') } as const;
}

/** Записывает платежи, архив и историю в облако; для пустого набора сначала спрашивает подтверждение. */
export async function saveBackup(confirmEmpty: () => Promise<boolean>): Promise<SaveResult> {
	const uid = useCloudStore.getState().uid;

	if (backupBusy) return { kind: 'busy' };

	if (!uid) return failure(null);

	backupBusy = true;

	try {
		const { payments, archived, history } = usePaymentStore.getState();

		if (payments.length + archived.length + history.length === 0 && !(await confirmEmpty())) {
			return { kind: 'cancelled' };
		}

		const document = buildBackupDocument({ payments, archived, history });
		await writeBackupDocument(uid, document);

		const info = { savedAt: new Date(), paymentCount: payments.length };

		if (useCloudStore.getState().uid === uid) useCloudStore.getState().setBackup({ state: 'ready', ...info });

		return { kind: 'saved', info };
	} catch (error) {
		return failure(error);
	} finally {
		backupBusy = false;
	}
}

/** Читает копию, проверяет её, спрашивает подтверждение и заменяет данные на телефоне. */
export async function restoreBackup(confirmRestore: (info: IBackupInfo) => Promise<boolean>): Promise<RestoreResult> {
	const uid = useCloudStore.getState().uid;

	if (backupBusy) return { kind: 'busy' };

	if (!uid) return failure(null);

	backupBusy = true;

	try {
		const record = await readBackupDocument(uid);

		if (!record) return { kind: 'none' };

		const snapshot = parseBackupDocument(record.data);

		if (!snapshot) return { kind: 'corrupt' };

		if (!(await confirmRestore(getBackupInfo(record.savedAt, record.data)))) return { kind: 'cancelled' };

		usePaymentStore.getState().restoreSnapshot(snapshot);

		return { kind: 'restored', paymentCount: snapshot.payments.length };
	} catch (error) {
		return failure(error);
	} finally {
		backupBusy = false;
	}
}
