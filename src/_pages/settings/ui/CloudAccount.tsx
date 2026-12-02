import IconLogout from '@tabler/icons-react-native/IconLogout';
import { View } from 'react-native';

import { formatBackupInfo, useCloudStore, type BackupStatus } from '@/features/cloud-backup';
import { AppText } from '@/shared/ui/app-text';
import { Button } from '@/shared/ui/button';
import { IconButton } from '@/shared/ui/icon-button';
import { createStyles } from '@/shared/ui/theme';

import { useCloudBackup } from '../lib/hooks/useCloudBackup.hook';

function describeBackup(backup: BackupStatus): string {
	switch (backup.state) {
		case 'unknown':
			return 'Проверяем копию…';
		case 'none':
			return 'Копии пока нет';
		case 'offline':
			return 'Нет связи с облаком';
		case 'ready':
			return `Копия: ${formatBackupInfo(backup)}`;
	}
}

/** Вошедший пользователь: email, строка о копии, кнопки «Сохранить», «Восстановить» и выход. */
export function CloudAccount() {
	const styles = useStyles();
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
				<IconButton icon={IconLogout} accessibilityLabel='Выйти' color='ink2' onPress={() => void logOut()} />
			</View>
			<View style={styles.actions}>
				<View style={styles.action}>
					<Button
						label='Сохранить'
						loading={operation === 'save'}
						disabled={operation === 'restore'}
						onPress={() => void save()}
					/>
				</View>
				<View style={styles.action}>
					<Button
						label='Восстановить'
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
