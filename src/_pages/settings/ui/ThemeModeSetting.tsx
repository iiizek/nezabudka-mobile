import { type ThemeMode, useSettingsStore } from '@/entities/settings';
import { useTranslation } from '@/shared/i18n';
import { LabeledField } from '@/shared/ui/labeled-field';
import { type ISegmentOption, SegmentedControl } from '@/shared/ui/segmented-control';

export function ThemeModeSetting() {
	const { t } = useTranslation();
	const themeMode = useSettingsStore((s) => s.themeMode);
	const setThemeMode = useSettingsStore((s) => s.setThemeMode);

	const options: ISegmentOption<ThemeMode>[] = [
		{ value: 'auto', label: t('settings.themeAuto') },
		{ value: 'light', label: t('settings.themeLight') },
		{ value: 'dark', label: t('settings.themeDark') },
	];

	return (
		<LabeledField label={t('settings.theme')}>
			<SegmentedControl label={t('settings.theme')} options={options} value={themeMode} onChange={setThemeMode} />
		</LabeledField>
	);
}
