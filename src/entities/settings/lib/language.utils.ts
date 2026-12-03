import type { AppLanguage } from '@/shared/i18n';

/** Определяет язык интерфейса: выбранный в настройках, а без выбора русский на русском телефоне и английский на любом другом. */
export function resolveLanguage(saved: AppLanguage | null, deviceLanguageCode: string | null | undefined): AppLanguage {
	if (saved) return saved;

	return deviceLanguageCode === 'ru' ? 'ru' : 'en';
}
