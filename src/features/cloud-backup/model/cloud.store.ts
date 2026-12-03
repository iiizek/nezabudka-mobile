import { create } from 'zustand';

import { isCloudConfigured, readBackupDocument, watchCloudUser } from '@/shared/api/firebase.api';

import { getBackupInfo, type IBackupInfo } from '../lib/backup.utils';

export type CloudStatus = 'unconfigured' | 'checking' | 'guest' | 'signedIn';

/** Что известно о копии в облаке: `unknown` пока читаем, `offline` если прочитать не удалось. */
export type BackupStatus = { state: 'unknown' | 'none' | 'offline' } | ({ state: 'ready' } & IBackupInfo);

interface ICloudState {
	status: CloudStatus;
	uid: string | null;
	email: string | null;
	backup: BackupStatus;
}

interface ICloudActions {
	/** Запоминает вошедшего пользователя или гостя. */
	setUser: (user: { uid: string; email: string } | null) => void;
	/** Обновляет сведения о копии. */
	setBackup: (backup: BackupStatus) => void;
}

/** Начальное состояние: без ключей облако не настроено, иначе ждём ответа Firebase. */
export const initialCloudState: ICloudState = {
	status: isCloudConfigured() ? 'checking' : 'unconfigured',
	uid: null,
	email: null,
	backup: { state: 'unknown' },
};

export const useCloudStore = create<ICloudState & ICloudActions>()((set) => ({
	...initialCloudState,

	setUser: (user) =>
		set(
			user
				? { status: 'signedIn', uid: user.uid, email: user.email, backup: { state: 'unknown' } }
				: { status: 'guest', uid: null, email: null, backup: { state: 'unknown' } }
		),

	setBackup: (backup) => set({ backup }),
}));

async function loadBackupInfo(uid: string) {
	let backup: BackupStatus;

	try {
		const record = await readBackupDocument(uid);
		backup = record ? { state: 'ready', ...getBackupInfo(record.savedAt, record.data) } : { state: 'none' };
	} catch {
		backup = { state: 'offline' };
	}

	// Пока читали, пользователь мог выйти или сменить аккаунт.
	if (useCloudStore.getState().uid === uid) useCloudStore.getState().setBackup(backup);
}

let stopWatching: (() => void) | null = null;

/** Подписывается на вход в аккаунт и читает сведения о копии; повторный вызов ничего не делает. */
export function startCloudSession() {
	if (stopWatching || !isCloudConfigured()) return;

	stopWatching = watchCloudUser((user) => {
		useCloudStore.getState().setUser(user);

		if (user) void loadBackupInfo(user.uid);
	});
}

/** Снимает подписку на вход; нужна тестам, приложение её не вызывает. */
export function stopCloudSession() {
	stopWatching?.();
	stopWatching = null;
}
