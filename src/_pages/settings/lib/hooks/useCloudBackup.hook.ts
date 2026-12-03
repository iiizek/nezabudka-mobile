import { Alert } from 'react-native';

import { formatBackupInfo, restoreBackup, saveBackup, signOut } from '@/features/cloud-backup';
import { i18n } from '@/shared/i18n';
import { confirmAction } from '@/shared/lib/confirm-action';
import { useOperation } from '@/shared/lib/useOperation.hook';

/** Выполняет действия острова «Облачная копия» и сообщает, чем они закончились. */
export function useCloudBackup() {
	const { operation, run } = useOperation<'save' | 'restore'>();

	const save = () =>
		run('save', async () => {
			const result = await saveBackup(() =>
				confirmAction({
					title: i18n.t('cloud.saveEmptyTitle'),
					message: i18n.t('cloud.saveEmptyMessage'),
					action: i18n.t('cloud.save'),
					destructive: false,
				})
			);

			if (result.kind === 'saved') Alert.alert(i18n.t('cloud.saved'), formatBackupInfo(result.info));
			else if (result.kind === 'error') Alert.alert(i18n.t('cloud.notSaved'), result.message);
		});

	const restore = () =>
		run('restore', async () => {
			const result = await restoreBackup((info) =>
				confirmAction({
					title: i18n.t('cloud.restoreTitle'),
					message: i18n.t('cloud.restoreMessage', { info: formatBackupInfo(info) }),
					action: i18n.t('cloud.restore'),
					destructive: false,
				})
			);

			switch (result.kind) {
				case 'restored':
					return Alert.alert(i18n.t('cloud.restored'), i18n.t('cloud.restoredMessage'));
				case 'none':
					return Alert.alert(i18n.t('cloud.noBackupTitle'), i18n.t('cloud.noBackupMessage'));
				case 'corrupt':
					return Alert.alert(i18n.t('cloud.notRestored'), i18n.t('cloud.corrupt'));
				case 'error':
					return Alert.alert(i18n.t('cloud.notRestored'), result.message);
			}
		});

	const logOut = async () => {
		const result = await signOut();

		if (!result.ok) Alert.alert(i18n.t('cloud.logOutFailed'), result.message);
	};

	return { operation, save, restore, logOut };
}
