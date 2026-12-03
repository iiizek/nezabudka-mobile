import { ScrollView, View } from 'react-native';

import { useTranslation } from '@/shared/i18n';
import { Island } from '@/shared/ui/island';
import { ScreenHeader } from '@/shared/ui/screen-header';
import { createStyles } from '@/shared/ui/theme';

import { CalendarSetting } from './CalendarSetting';
import { CloudSetting } from './CloudSetting';
import { DataFilesSetting } from './DataFilesSetting';
import { LanguageSetting } from './LanguageSetting';
import { NotificationSetting } from './NotificationSetting';
import { ThemeModeSetting } from './ThemeModeSetting';

export function SettingsPage() {
	const styles = useStyles();
	const { t } = useTranslation();

	return (
		<View style={styles.root}>
			<ScreenHeader title={t('settings.title')} />
			<ScrollView contentContainerStyle={styles.content}>
				<CloudSetting />
				<Island accessibilityLabel={t('settings.appearance')}>
					<ThemeModeSetting />
					<LanguageSetting />
				</Island>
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
		padding: t.space.xs,
		backgroundColor: t.colors.canvas,
	},
	content: {
		gap: t.space.xs,
	},
}));
