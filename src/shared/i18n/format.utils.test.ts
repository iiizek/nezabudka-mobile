import {
	formatDateTime,
	formatDayMonth,
	formatDayMonthYear,
	formatMoney,
	formatMonthName,
	formatNumber,
	getCurrentLanguage,
} from './format.utils';
import { i18n } from './i18n';

/** Intl ставит неразрывные пробелы; в тестах сравниваем с обычными. */
const plain = (text: string) => text.replace(/[  ]/g, ' ');

describe('форматирование по языку', () => {
	afterEach(async () => {
		await i18n.changeLanguage('ru');
	});

	it('форматирует суммы по-русски', () => {
		expect(plain(formatMoney(1200, 'RUB'))).toBe('1 200,00 ₽');
		expect(plain(formatMoney(1200, 'RUB', true))).toBe('1 200 ₽');
		expect(plain(formatNumber(12.345, 1))).toBe('12,3');
	});

	it('форматирует суммы по-английски', async () => {
		await i18n.changeLanguage('en');

		expect(formatMoney(1200, 'RUB')).toBe('₽1,200.00');
		expect(formatMoney(1200, 'USD')).toBe('$1,200.00');
		expect(formatNumber(12.345, 1)).toBe('12.3');
	});

	it('форматирует даты по-русски', () => {
		expect(formatDayMonth(new Date(2026, 10, 20))).toBe('20 ноября');
		expect(formatDayMonthYear(new Date(2026, 10, 20))).toBe('20 ноября 2026 г.');
		expect(formatMonthName(new Date(2026, 11, 1), 'long')).toBe('декабрь');
		expect(plain(formatDateTime(new Date(2026, 10, 24, 14, 32)))).toContain('14:32');
	});

	it('форматирует даты по-английски', async () => {
		await i18n.changeLanguage('en');

		expect(formatDayMonth(new Date(2026, 10, 20))).toBe('November 20');
		expect(formatDayMonthYear(new Date(2026, 10, 20))).toBe('November 20, 2026');
		expect(formatMonthName(new Date(2026, 11, 1), 'long')).toBe('December');
		expect(formatMonthName(new Date(2026, 11, 1), 'short')).toBe('Dec');
	});

	it('меняет результат следующего вызова после смены языка', async () => {
		const date = new Date(2026, 10, 20);
		const before = formatDayMonth(date);

		await i18n.changeLanguage('en');

		expect(formatDayMonth(date)).not.toBe(before);
		expect(getCurrentLanguage()).toBe('en');
	});
});
