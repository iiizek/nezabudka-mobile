import { ScrollView, View } from 'react-native';

import { useTranslation } from '@/shared/i18n';
import { ScreenHeader } from '@/shared/ui/screen-header';
import { createStyles } from '@/shared/ui/theme';

import { CloudSetting } from './CloudSetting';
import { ThemeModeSetting } from './ThemeModeSetting';

/** Вкладка «Настройки»: облачная копия, оформление и язык; уведомления и календарь добавятся позже. */
export function SettingsPage() {
	const styles = useStyles();
	const { t } = useTranslation();

	return (
		<View style={styles.root}>
			<ScreenHeader title={t('settings.title')} />
			<ScrollView contentContainerStyle={styles.content}>
				<CloudSetting />
				<ThemeModeSetting />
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
