import type { AppLanguage } from '@/shared/i18n';

/** Выбирает язык интерфейса: выбранный пользователем, иначе русский для русского телефона, иначе английский. */
export function resolveLanguage(saved: AppLanguage | null, deviceLanguageCode: string | null | undefined): AppLanguage {
	if (saved) return saved;

	return deviceLanguageCode === 'ru' ? 'ru' : 'en';
}
