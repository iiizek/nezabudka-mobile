import { create } from 'zustand';

import { isCloudConfigured, readBackupDocument, watchCloudUser } from '@/shared/api/firebase.api';

import { getBackupInfo, type IBackupInfo } from '../lib/backup.utils';

export type BackupStatus = { state: 'unknown' | 'none' | 'offline' } | ({ state: 'ready' } & IBackupInfo);

interface ICloudState {
	status: 'unconfigured' | 'checking' | 'guest' | 'signedIn';
	uid: string | null;
	email: string | null;
	backup: BackupStatus;
}

interface ICloudActions {
	/** Запоминает вошедшего пользователя; `null` — гость. */
	setUser: (user: { uid: string; email: string } | null) => void;
	setBackup: (backup: BackupStatus) => void;
}

export const useCloudStore = create<ICloudState & ICloudActions>()((set) => ({
	status: isCloudConfigured() ? 'checking' : 'unconfigured',
	uid: null,
	email: null,
	backup: { state: 'unknown' },

	setUser: (user) =>
		set({
			status: user ? 'signedIn' : 'guest',
			uid: user?.uid ?? null,
			email: user?.email ?? null,
			backup: { state: 'unknown' },
		}),

	setBackup: (backup) => set({ backup }),
}));

async function readBackupStatus(uid: string): Promise<BackupStatus> {
	try {
		const record = await readBackupDocument(uid);

		return record ? { state: 'ready', ...getBackupInfo(record) } : { state: 'none' };
	} catch {
		return { state: 'offline' };
	}
}

async function refreshBackupStatus(uid: string) {
	const backup = await readBackupStatus(uid);

	// Пока копия читалась, пользователь мог выйти или сменить аккаунт.
	if (useCloudStore.getState().uid === uid) useCloudStore.getState().setBackup(backup);
}

/** Следит за входом в аккаунт и узнаёт, есть ли у пользователя копия; возвращает функцию остановки. */
export function startCloudSession() {
	if (!isCloudConfigured()) return;

	return watchCloudUser((user) => {
		useCloudStore.getState().setUser(user);

		if (user) void refreshBackupStatus(user.uid);
	});
}
