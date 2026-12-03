import {
	formatDateTime,
	formatDayMonth,
	formatDayMonthYear,
	formatMoney,
	formatMonthName,
	formatNumber,
} from './format.utils';
import { i18n } from './i18n';

const date = new Date(2026, 10, 20, 14, 32);

/** Форматирует всё сразу и заменяет неразрывные пробелы обычными. */
function formatAll() {
	return [
		formatMoney(1200, 'RUB'),
		formatMoney(1200, 'RUB', { whole: true }),
		formatNumber(12.345, 1),
		formatDayMonth(date),
		formatDayMonthYear(date),
		formatMonthName(date, 'long'),
		formatDateTime(date),
	].map((text) => text.replace(/\s/g, ' '));
}

afterEach(() => i18n.changeLanguage('ru'));

it('суммы и даты меняют вид вместе с языком интерфейса', async () => {
	expect(formatAll()).toEqual([
		'1 200,00 ₽',
		'1 200 ₽',
		'12,3',
		'20 ноября',
		'20 ноября 2026 г.',
		'ноябрь',
		'20 нояб. 2026 г., 14:32',
	]);

	await i18n.changeLanguage('en');

	expect(formatAll()).toEqual([
		'₽1,200.00',
		'₽1,200',
		'12.3',
		'November 20',
		'November 20, 2026',
		'November',
		'Nov 20, 2026, 2:32 PM',
	]);
});
