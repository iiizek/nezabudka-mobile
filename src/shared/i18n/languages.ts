export const languages = ['ru', 'en'] as const;

export type AppLanguage = (typeof languages)[number];

export const localeTags: Record<AppLanguage, string> = {
	ru: 'ru-RU',
	en: 'en-US',
};

/** Каждый язык назван на нём самом, чтобы его узнали при любом языке интерфейса. */
export const languageNames: Record<AppLanguage, string> = {
	ru: 'Русский',
	en: 'English',
};
