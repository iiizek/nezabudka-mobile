import { ScrollView, View } from 'react-native';

import { ScreenHeader } from '@/shared/ui/screen-header';
import { createStyles } from '@/shared/ui/theme';

import { CloudSetting } from './CloudSetting';
import { ThemeModeSetting } from './ThemeModeSetting';

/** Вкладка «Настройки»: облачная копия и оформление; язык, уведомления и календарь добавятся позже. */
export function SettingsPage() {
	const styles = useStyles();

	return (
		<View style={styles.root}>
			<ScreenHeader title='Настройки' />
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
