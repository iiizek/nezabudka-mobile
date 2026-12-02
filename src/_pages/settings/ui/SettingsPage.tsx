import { ScrollView, View } from 'react-native';

import { useTranslation } from '@/shared/i18n';
import { ScreenHeader } from '@/shared/ui/screen-header';
import { createStyles } from '@/shared/ui/theme';

import { CalendarSetting } from './CalendarSetting';
import { CloudSetting } from './CloudSetting';
import { DataFilesSetting } from './DataFilesSetting';
import { NotificationSetting } from './NotificationSetting';
import { ThemeModeSetting } from './ThemeModeSetting';

/** Вкладка «Настройки»: облачная копия, оформление, язык, уведомления, Google Календарь и файлы с данными. */
export function SettingsPage() {
	const styles = useStyles();
	const { t } = useTranslation();

	return (
		<View style={styles.root}>
			<ScreenHeader title={t('settings.title')} />
			<ScrollView contentContainerStyle={styles.content}>
				<CloudSetting />
				<ThemeModeSetting />
				<NotificationSetting />
				<CalendarSetting />
				<DataFilesSetting />
			</ScrollView>
		</View>
	);
}

const useStyles = createStyles((t) => ({
	root: {
		flex: 1,
		backgroundColor: t.colors.canvas,
	},
	content: {
		gap: t.space.xs,
		padding: t.space.xs,
	},
}));
