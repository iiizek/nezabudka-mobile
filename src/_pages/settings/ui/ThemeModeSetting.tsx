import { View } from 'react-native';

import { type ThemeMode, useSettingsStore } from '@/entities/settings';
import { useTranslation } from '@/shared/i18n';
import { AppText } from '@/shared/ui/app-text';
import { Island } from '@/shared/ui/island';
import { type ISegmentOption, SegmentedControl } from '@/shared/ui/segmented-control';
import { createStyles } from '@/shared/ui/theme';

import { LanguageSetting } from './LanguageSetting';

/** Остров «Оформление» с выбором режима темы и языка. */
export function ThemeModeSetting() {
	const styles = useStyles();
	const { t } = useTranslation();
	const themeMode = useSettingsStore((s) => s.themeMode);

	const options: ISegmentOption<ThemeMode>[] = [
		{ value: 'auto', label: t('settings.themeAuto') },
		{ value: 'light', label: t('settings.themeLight') },
		{ value: 'dark', label: t('settings.themeDark') },
	];

	return (
		<Island accessibilityLabel={t('settings.appearance')}>
			<View style={styles.field}>
				<AppText variant='label' color='ink2'>
					{t('settings.theme')}
				</AppText>
				<SegmentedControl
					label={t('settings.theme')}
					options={options}
					value={themeMode}
					onChange={(mode) => useSettingsStore.getState().setThemeMode(mode)}
				/>
			</View>
			<LanguageSetting />
		</Island>
	);
}

const useStyles = createStyles((t) => ({
	field: {
		gap: t.space.xs,
	},
}));
