import { View } from 'react-native';

import { useSettingsStore, type ThemeMode } from '@/entities/settings';
import { AppText } from '@/shared/ui/app-text';
import { Island } from '@/shared/ui/island';
import { SegmentedControl, type ISegmentOption } from '@/shared/ui/segmented-control';
import { createStyles } from '@/shared/ui/theme';

const options: ISegmentOption<ThemeMode>[] = [
	{ value: 'auto', label: 'Авто' },
	{ value: 'light', label: 'Светлая' },
	{ value: 'dark', label: 'Тёмная' },
];

/** Остров «Оформление» с выбором режима темы. */
export function ThemeModeSetting() {
	const styles = useStyles();
	const themeMode = useSettingsStore((s) => s.themeMode);

	return (
		<Island accessibilityLabel='Оформление'>
			<View style={styles.field}>
				<AppText variant='label' color='ink2'>
					Тема
				</AppText>
				<SegmentedControl
					label='Тема'
					options={options}
					value={themeMode}
					onChange={(mode) => useSettingsStore.getState().setThemeMode(mode)}
				/>
			</View>
		</Island>
	);
}

const useStyles = createStyles((t) => ({
	field: {
		gap: t.space.xs,
	},
}));
