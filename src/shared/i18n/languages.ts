export const languages = ['ru', 'en'] as const;

export type AppLanguage = (typeof languages)[number];

/** Теги локали для `Intl`: региональные варианты языков не различаются. */
export const localeTags: Record<AppLanguage, string> = {
	ru: 'ru-RU',
	en: 'en-US',
};

/** Названия языков на них самих: не зависят от текущего языка интерфейса. */
export const languageNames: Record<AppLanguage, string> = {
	ru: 'Русский',
	en: 'English',
};

export function isAppLanguage(value: unknown): value is AppLanguage {
	return languages.some((language) => language === value);
}
