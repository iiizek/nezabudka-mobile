import { useTranslation } from '@/shared/i18n';
import { AppText } from '@/shared/ui/app-text';

export function RateHint() {
	const { t } = useTranslation();

	return (
		<AppText variant='body' color='ink2' accessibilityRole='text'>
			{t('totals.rateHint')}
		</AppText>
	);
}
