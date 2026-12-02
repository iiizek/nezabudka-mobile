import { Switch, View } from 'react-native';

import { useSettingsStore } from '@/entities/settings';
import { isNotificationsAvailable } from '@/shared/api/notifications.api';
import { useTranslation } from '@/shared/i18n';
import { AppText } from '@/shared/ui/app-text';
import { Button } from '@/shared/ui/button';
import { Island } from '@/shared/ui/island';
import { createStyles, useTheme } from '@/shared/ui/theme';

import { useNotificationSettings } from '../lib/hooks/useNotificationSettings.hook';

/** Остров «Уведомления»: переключатель напоминаний о сроках и кнопка «Отправить тестовое». */
export function NotificationSetting() {
	const theme = useTheme();
	const styles = useStyles();
	const { t } = useTranslation();
	const enabled = useSettingsStore((s) => s.notificationsEnabled);
	const { operation, toggle, sendTest } = useNotificationSettings();
	const available = isNotificationsAvailable();
	const busy = operation !== null;

	return (
		<Island accessibilityLabel={t('notifications.a11y')}>
			<View style={styles.row}>
				<View style={styles.labels}>
					<AppText variant='cardTitle'>{t('notifications.title')}</AppText>
					<AppText variant='caption' color='ink3'>
						{available ? t('notifications.hint') : t('notifications.unavailable')}
					</AppText>
				</View>
				<Switch
					accessibilityLabel={t('notifications.title')}
					value={enabled}
					disabled={!available || busy}
					onValueChange={toggle}
					trackColor={{ false: theme.colors.lineStrong, true: theme.colors.paid }}
					thumbColor={enabled ? theme.colors.onPaid : theme.colors.ink3}
				/>
			</View>
			<Button
				label={t('notifications.sendTest')}
				variant='secondary'
				loading={operation === 'test'}
				disabled={!available || busy}
				onPress={() => void sendTest()}
			/>
		</Island>
	);
}

const useStyles = createStyles((t) => ({
	row: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: t.space.md,
	},
	labels: {
		flex: 1,
		gap: t.space.xs,
	},
}));
