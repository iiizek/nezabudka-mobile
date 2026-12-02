import { useLocales } from 'expo-localization';
import { View } from 'react-native';

import { resolveLanguage, useSettingsStore } from '@/entities/settings';
import { languageNames, languages, useTranslation, type AppLanguage } from '@/shared/i18n';
import { AppText } from '@/shared/ui/app-text';
import { SegmentedControl, type ISegmentOption } from '@/shared/ui/segmented-control';
import { createStyles } from '@/shared/ui/theme';

const options: ISegmentOption<AppLanguage>[] = languages.map((language) => ({
	value: language,
	label: languageNames[language],
}));

/** Переключатель языка интерфейса: отмечен действующий язык, нажатие записывает явный выбор. */
export function LanguageSetting() {
	const styles = useStyles();
	const { t } = useTranslation();
	const savedLanguage = useSettingsStore((s) => s.language);
	const deviceLanguage = useLocales()[0].languageCode;

	return (
		<View style={styles.field}>
			<AppText variant='label' color='ink2'>
				{t('settings.language')}
			</AppText>
			<SegmentedControl
				label={t('settings.language')}
				options={options}
				value={resolveLanguage(savedLanguage, deviceLanguage)}
				onChange={(language) => useSettingsStore.getState().setLanguage(language)}
			/>
		</View>
	);
}

const useStyles = createStyles((t) => ({
	field: {
		gap: t.space.xs,
	},
}));
