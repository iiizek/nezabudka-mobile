import { useRef, useState } from 'react';
import { Alert } from 'react-native';

import { formatBackupInfo, restoreBackup, saveBackup, signOut } from '@/features/cloud-backup';
import { i18n } from '@/shared/i18n';

export type BackupOperation = 'save' | 'restore';

function ask(title: string, message: string, confirmLabel: string): Promise<boolean> {
	return new Promise((resolve) => {
		Alert.alert(
			title,
			message,
			[
				{ text: i18n.t('common.cancel'), style: 'cancel', onPress: () => resolve(false) },
				{ text: confirmLabel, onPress: () => resolve(true) },
			],
			{ cancelable: true, onDismiss: () => resolve(false) }
		);
	});
}

/** Запускает сохранение, восстановление и выход с окнами подтверждения и итоговыми сообщениями. */
export function useCloudBackup() {
	const running = useRef(false);
	const [operation, setOperation] = useState<BackupOperation | null>(null);

	async function run(kind: BackupOperation, action: () => Promise<void>) {
		// Состояние обновляется после рендера, поэтому второе нажатие ловит флаг в ref.
		if (running.current) return;

		running.current = true;
		setOperation(kind);

		try {
			await action();
		} finally {
			running.current = false;
			setOperation(null);
		}
	}

	const save = () =>
		run('save', async () => {
			const result = await saveBackup(() =>
				ask(i18n.t('cloud.saveEmptyTitle'), i18n.t('cloud.saveEmptyMessage'), i18n.t('cloud.save'))
			);

			if (result.kind === 'saved') {
				Alert.alert(i18n.t('cloud.saved'), formatBackupInfo(result.info));
			} else if (result.kind === 'offline' || result.kind === 'error') {
				Alert.alert(i18n.t('cloud.notSaved'), result.message);
			}
		});

	const restore = () =>
		run('restore', async () => {
			const result = await restoreBackup((info) =>
				ask(
					i18n.t('cloud.restoreTitle'),
					i18n.t('cloud.restoreMessage', { info: formatBackupInfo(info) }),
					i18n.t('cloud.restore')
				)
			);

			if (result.kind === 'restored') {
				Alert.alert(i18n.t('cloud.restored'), i18n.t('cloud.restoredMessage'));
			} else if (result.kind === 'none') {
				Alert.alert(i18n.t('cloud.noBackupTitle'), i18n.t('cloud.noBackupMessage'));
			} else if (result.kind === 'corrupt') {
				Alert.alert(i18n.t('cloud.notRestored'), i18n.t('cloud.corrupt'));
			} else if (result.kind === 'offline' || result.kind === 'error') {
				Alert.alert(i18n.t('cloud.notRestored'), result.message);
			}
		});

	const logOut = async () => {
		const result = await signOut();

		if (!result.ok) Alert.alert(i18n.t('cloud.logOutFailed'), result.message);
	};

	return { operation, save, restore, logOut };
}
