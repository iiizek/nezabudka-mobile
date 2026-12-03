export { useTranslation } from 'react-i18next';
export type { TFunction } from 'i18next';

export {
	formatDateTime,
	formatDayMonth,
	formatDayMonthYear,
	formatMoney,
	formatMonthName,
	formatNumber,
	getCurrentLanguage,
} from './format.utils';

export { i18n } from './i18n';
export { isAppLanguage, languageNames, languages, localeTags, type AppLanguage } from './languages';
