import { useTranslation } from '@/shared/i18n';
import { AppText } from '@/shared/ui/app-text';

/** Подсказка вместо суммы в рублях, когда для платежа в валюте нет курса. */
export function RateHint() {
	const { t } = useTranslation();

	return (
		<AppText variant='body' color='ink2' accessibilityRole='text'>
			{t('totals.rateHint')}
		</AppText>
	);
}
