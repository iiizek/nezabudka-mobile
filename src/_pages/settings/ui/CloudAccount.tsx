import { View } from 'react-native';
import IconLogout from '@tabler/icons-react-native/IconLogout';

import { type BackupStatus, formatBackupInfo, useCloudStore } from '@/features/cloud-backup';
import { i18n, useTranslation } from '@/shared/i18n';
import { AppText } from '@/shared/ui/app-text';
import { Button } from '@/shared/ui/button';
import { IconButton } from '@/shared/ui/icon-button';
import { createStyles } from '@/shared/ui/theme';

import { useCloudBackup } from '../lib/hooks/useCloudBackup.hook';

function describeBackup(backup: BackupStatus): string {
	switch (backup.state) {
		case 'unknown':
			return i18n.t('cloud.checkingBackup');
		case 'none':
			return i18n.t('cloud.noBackup');
		case 'offline':
			return i18n.t('cloud.offline');
		case 'ready':
			return i18n.t('cloud.backupInfo', { info: formatBackupInfo(backup) });
	}
}

/** Вошедший пользователь: email, строка о копии, кнопки «Сохранить», «Восстановить» и выход. */
export function CloudAccount() {
	// Текст берётся из глобального языка, поэтому результат нельзя кэшировать по пропсам.
	'use no memo';

	const styles = useStyles();
	const { t } = useTranslation();
	const email = useCloudStore((s) => s.email);
	const backup = useCloudStore((s) => s.backup);
	const { operation, save, restore, logOut } = useCloudBackup();

	return (
		<>
			<View style={styles.account}>
				<View style={styles.info}>
					<AppText variant='cardTitle' numberOfLines={1}>
						{email}
					</AppText>
					<AppText variant='caption' color='ink3'>
						{describeBackup(backup)}
					</AppText>
				</View>
				<IconButton
					icon={IconLogout}
					accessibilityLabel={t('cloud.logOut')}
					color='ink2'
					onPress={() => void logOut()}
				/>
			</View>
			<View style={styles.actions}>
				<View style={styles.action}>
					<Button
						label={t('cloud.save')}
						loading={operation === 'save'}
						disabled={operation === 'restore'}
						onPress={() => void save()}
					/>
				</View>
				<View style={styles.action}>
					<Button
						label={t('cloud.restore')}
						variant='secondary'
						loading={operation === 'restore'}
						disabled={operation === 'save'}
						onPress={() => void restore()}
					/>
				</View>
			</View>
		</>
	);
}

const useStyles = createStyles((t) => ({
	account: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: t.space.md,
	},
	info: {
		flex: 1,
		minWidth: 0,
		gap: t.space.xs,
	},
	actions: {
		flexDirection: 'row',
		gap: t.space.sm,
	},
	action: {
		flex: 1,
	},
}));
