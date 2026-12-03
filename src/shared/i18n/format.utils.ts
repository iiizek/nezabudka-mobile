import { i18n } from './i18n';
import { type AppLanguage, localeTags } from './languages';

const cache = new Map<string, Intl.NumberFormat | Intl.DateTimeFormat>();

/** Возвращает язык, действующий в экземпляре i18n; неизвестный код сводится к русскому. */
export function getCurrentLanguage(): AppLanguage {
	return i18n.language === 'en' ? 'en' : 'ru';
}

function getNumberFormat(options: Intl.NumberFormatOptions) {
	const tag = localeTags[getCurrentLanguage()];
	const key = `n|${tag}|${JSON.stringify(options)}`;
	let format = cache.get(key);

	if (!format) {
		format = new Intl.NumberFormat(tag, options);
		cache.set(key, format);
	}

	return format as Intl.NumberFormat;
}

function getDateFormat(options: Intl.DateTimeFormatOptions) {
	const tag = localeTags[getCurrentLanguage()];
	const key = `d|${tag}|${JSON.stringify(options)}`;
	let format = cache.get(key);

	if (!format) {
		format = new Intl.DateTimeFormat(tag, options);
		cache.set(key, format);
	}

	return format as Intl.DateTimeFormat;
}

/** Форматирует сумму как деньги в валюте; `whole` убирает копейки. */
export function formatMoney(amount: number, currency: string, whole = false): string {
	const digits = whole ? { minimumFractionDigits: 0, maximumFractionDigits: 0 } : {};

	return getNumberFormat({ style: 'currency', currency, currencyDisplay: 'narrowSymbol', ...digits }).format(amount);
}

/** Форматирует число с фиксированным числом знаков после запятой, без знака валюты. */
export function formatNumber(value: number, fractionDigits: number): string {
	return getNumberFormat({ minimumFractionDigits: fractionDigits, maximumFractionDigits: fractionDigits }).format(
		value
	);
}

/** Форматирует день с месяцем: «20 ноября» или «November 20». */
export function formatDayMonth(date: Date): string {
	return getDateFormat({ day: 'numeric', month: 'long' }).format(date);
}

/** Форматирует день с месяцем и годом. */
export function formatDayMonthYear(date: Date): string {
	return getDateFormat({ day: 'numeric', month: 'long', year: 'numeric' }).format(date);
}

/** Возвращает название месяца: полное или краткое, как отдаёт `Intl`. */
export function formatMonthName(date: Date, style: 'long' | 'short'): string {
	return getDateFormat({ month: style }).format(date);
}

/** Форматирует дату и время: «24 нояб. 2026 г., 14:32». */
export function formatDateTime(date: Date): string {
	return getDateFormat({ dateStyle: 'medium', timeStyle: 'short' }).format(date);
}
