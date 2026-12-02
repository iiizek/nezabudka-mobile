import { AppText } from '@/shared/ui/app-text';

/** Подсказка вместо суммы в рублях, когда для платежа в валюте нет курса. */
export function RateHint() {
	return (
		<AppText variant='body' color='ink2' accessibilityRole='text'>
			Для пересчёта в рубли нужен курс ЦБ и подключение к сети.
		</AppText>
	);
}
