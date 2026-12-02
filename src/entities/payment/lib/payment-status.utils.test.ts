import { i18n } from '@/shared/i18n';

import { formatPaymentStatus, getPaymentStatus } from './payment-status.utils';

const today = new Date(2026, 10, 24, 10, 0);

function daysFromToday(offset: number, hours = 12, minutes = 0) {
	return new Date(2026, 10, 24 + offset, hours, minutes);
}

describe('getPaymentStatus', () => {
	it('считает срок вчера просроченным', () => {
		expect(getPaymentStatus(daysFromToday(-1), today)).toEqual({ kind: 'overdue', days: -1 });
	});

	it('считает срок сегодня «скоро», а не просроченным', () => {
		expect(getPaymentStatus(daysFromToday(0), today)).toEqual({ kind: 'soon', days: 0 });
	});

	it('считает срок через 7 дней «скоро»', () => {
		expect(getPaymentStatus(daysFromToday(7), today).kind).toBe('soon');
	});

	it('считает срок через 8 дней «позже»', () => {
		expect(getPaymentStatus(daysFromToday(8), today)).toEqual({ kind: 'later', days: 8 });
	});

	it('не считает просроченным срок сегодня в 23:59 при «сейчас» 00:01', () => {
		const status = getPaymentStatus(daysFromToday(0, 23, 59), daysFromToday(0, 0, 1));

		expect(status).toEqual({ kind: 'soon', days: 0 });
	});

	it('считает дни через стык месяцев и лет', () => {
		const status = getPaymentStatus(new Date(2027, 0, 3), new Date(2026, 11, 29, 15, 0));

		expect(status).toEqual({ kind: 'soon', days: 5 });
	});

	it('не сдвигает границу при переходе на летнее время', () => {
		// В таймзонах с переводом часов сутки 29 марта 2026 длятся 23 или 25 часов, а день остаётся одним
		const status = getPaymentStatus(new Date(2026, 2, 30, 0, 30), new Date(2026, 2, 29, 23, 30));

		expect(status).toEqual({ kind: 'soon', days: 1 });
	});
});

describe('formatPaymentStatus', () => {
	const nbsp = ' ';

	it.each([
		[1, `Через 1${nbsp}день`],
		[2, `Через 2${nbsp}дня`],
		[5, `Через 5${nbsp}дней`],
		[11, `Через 11${nbsp}дней`],
		[21, `Через 21${nbsp}день`],
	])('склоняет «через %i дн.»', (days, expected) => {
		expect(formatPaymentStatus({ kind: 'later', days })).toBe(expected);
	});

	it('пишет «Сегодня» без числа дней', () => {
		expect(formatPaymentStatus({ kind: 'soon', days: 0 })).toBe('Сегодня');
	});

	it('пишет подпись просроченного платежа', () => {
		expect(formatPaymentStatus({ kind: 'overdue', days: -2 })).toBe(`Просрочен на 2${nbsp}дня`);
		expect(formatPaymentStatus({ kind: 'overdue', days: -1 })).toBe(`Просрочен на 1${nbsp}день`);
	});
});

describe('formatPaymentStatus на английском', () => {
	const nbsp = ' ';

	afterEach(async () => {
		await i18n.changeLanguage('ru');
	});

	it.each([
		[-2, `Overdue by 2${nbsp}days`],
		[-1, `Overdue by 1${nbsp}day`],
		[0, 'Today'],
		[1, `In 1${nbsp}day`],
		[3, `In 3${nbsp}days`],
		[11, `In 11${nbsp}days`],
	])('подписывает %i дн. как «%s»', async (days, expected) => {
		await i18n.changeLanguage('en');

		expect(formatPaymentStatus({ kind: 'later', days })).toBe(expected);
	});
});
