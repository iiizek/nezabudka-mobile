import { i18n } from './i18n';
import { localeTags } from './languages';

// Создавать форматтеры дорого, а при прокрутке списка они нужны десятки раз.
const numberFormats = new Map<string, Intl.NumberFormat>();
const dateFormats = new Map<string, Intl.DateTimeFormat>();

function getLocaleTag() {
	return i18n.language === 'en' ? localeTags.en : localeTags.ru;
}

function getNumberFormat(options: Intl.NumberFormatOptions) {
	const tag = getLocaleTag();
	const key = tag + JSON.stringify(options);
	const format = numberFormats.get(key) ?? new Intl.NumberFormat(tag, options);
	numberFormats.set(key, format);

	return format;
}

function getDateFormat(options: Intl.DateTimeFormatOptions) {
	const tag = getLocaleTag();
	const key = tag + JSON.stringify(options);
	const format = dateFormats.get(key) ?? new Intl.DateTimeFormat(tag, options);
	dateFormats.set(key, format);

	return format;
}

/** Форматирует сумму в валюте; `whole` убирает копейки. */
export function formatMoney(amount: number, currency: string, { whole = false } = {}): string {
	const digits = whole ? { minimumFractionDigits: 0, maximumFractionDigits: 0 } : {};

	return getNumberFormat({ style: 'currency', currency, currencyDisplay: 'narrowSymbol', ...digits }).format(amount);
}

/** Форматирует число с заданным количеством знаков после запятой. */
export function formatNumber(value: number, fractionDigits: number): string {
	return getNumberFormat({ minimumFractionDigits: fractionDigits, maximumFractionDigits: fractionDigits }).format(
		value
	);
}

/** Форматирует день и месяц: «20 ноября». */
export function formatDayMonth(date: Date): string {
	return getDateFormat({ day: 'numeric', month: 'long' }).format(date);
}

/** Форматирует день, месяц и год: «20 ноября 2026 г.». */
export function formatDayMonthYear(date: Date): string {
	return getDateFormat({ day: 'numeric', month: 'long', year: 'numeric' }).format(date);
}

/** Возвращает название месяца, полное или сокращённое. */
export function formatMonthName(date: Date, style: 'long' | 'short'): string {
	return getDateFormat({ month: style }).format(date);
}

/** Форматирует дату и время: «24 нояб. 2026 г., 14:32». */
export function formatDateTime(date: Date): string {
	return getDateFormat({ dateStyle: 'medium', timeStyle: 'short' }).format(date);
}
