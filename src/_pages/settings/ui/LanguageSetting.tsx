import { useLocales } from 'expo-localization';

import { resolveLanguage, useSettingsStore } from '@/entities/settings';
import { type AppLanguage, languageNames, languages, useTranslation } from '@/shared/i18n';
import { LabeledField } from '@/shared/ui/labeled-field';
import { type ISegmentOption, SegmentedControl } from '@/shared/ui/segmented-control';

const options: ISegmentOption<AppLanguage>[] = languages.map((language) => ({
	value: language,
	label: languageNames[language],
}));

export function LanguageSetting() {
	const { t } = useTranslation();
	const savedLanguage = useSettingsStore((s) => s.language);
	const setLanguage = useSettingsStore((s) => s.setLanguage);
	const deviceLanguage = useLocales()[0].languageCode;

	return (
		<LabeledField label={t('settings.language')}>
			<SegmentedControl
				label={t('settings.language')}
				options={options}
				value={resolveLanguage(savedLanguage, deviceLanguage)}
				onChange={setLanguage}
			/>
		</LabeledField>
	);
}
