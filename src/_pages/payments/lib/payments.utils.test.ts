import type { Currency, Payment } from '@/entities/payment';
import { shiftDueByPeriod } from '@/entities/payment';
import { formatMoney, i18n } from '@/shared/i18n';

import { countByFilter, filterPayments, formatPaidMessage, groupPaymentsByMonth } from './payments.utils';

const today = new Date(2026, 10, 24, 10, 0);

function payment(due: string, amount = 100, currency: Currency = 'RUB'): Payment {
	return {
		id: `${due}-${amount}-${currency}`,
		name: 'Платёж',
		amount,
		currency,
		due,
		repeat: 'month',
		remindDays: 3,
		note: '',
	};
}

describe('количество платежей', () => {
	afterEach(async () => {
		await i18n.changeLanguage('ru');
	});

	it.each([
		[1, '1 платёж'],
		[2, '2 платежа'],
		[5, '5 платежей'],
		[11, '11 платежей'],
		[21, '21 платёж'],
		[0, '0 платежей'],
	])('подписывает %d как %s', (count, expected) => {
		expect(i18n.t('payments.count', { count })).toBe(expected);
	});

	it.each([
		[1, '1 payment'],
		[2, '2 payments'],
		[5, '5 payments'],
	])('по-английски подписывает %d как %s', async (count, expected) => {
		await i18n.changeLanguage('en');

		expect(i18n.t('payments.count', { count })).toBe(expected);
	});
});

describe('секции по месяцам на английском', () => {
	afterEach(async () => {
		await i18n.changeLanguage('ru');
	});

	it('называет секции английскими месяцами и пишет суммы по-английски', async () => {
		await i18n.changeLanguage('en');

		const sections = groupPaymentsByMonth([payment('2026-12-02', 1200), payment('2027-01-05')], today);

		expect(sections.map((section) => section.title)).toEqual(['December', 'January 2027']);
		expect(sections[0].sum).toBe('₽1,200.00');
	});
});

describe('filterPayments', () => {
	const list = [payment('2026-11-23'), payment('2026-11-24'), payment('2026-12-01'), payment('2026-12-02')];

	it('«все» возвращает все платежи', () => {
		expect(filterPayments(list, 'all', today)).toHaveLength(4);
	});

	it('«скоро» включает сегодня и +7 дней, но не вчера и не +8', () => {
		expect(filterPayments(list, 'soon', today).map((item) => item.due)).toEqual(['2026-11-24', '2026-12-01']);
	});

	it('«просрочено» оставляет только сроки раньше сегодняшнего дня', () => {
		expect(filterPayments(list, 'overdue', today).map((item) => item.due)).toEqual(['2026-11-23']);
	});
});

describe('countByFilter', () => {
	it('считает по всем платежам', () => {
		const list = [payment('2026-11-23'), payment('2026-11-24'), payment('2026-11-30'), payment('2027-01-01')];

		expect(countByFilter(list, today)).toEqual({ all: 4, soon: 2, overdue: 1 });
	});
});

describe('groupPaymentsByMonth', () => {
	it('сортирует месяцы и платежи внутри по возрастанию', () => {
		const sections = groupPaymentsByMonth(
			[payment('2026-12-03'), payment('2026-11-28'), payment('2026-11-25')],
			today
		);

		expect(sections.map((section) => section.title)).toEqual(['Ноябрь', 'Декабрь']);
		expect(sections[0].data.map((item) => item.due)).toEqual(['2026-11-25', '2026-11-28']);
	});

	it('ставит просроченный платёж прошлого месяца выше текущего', () => {
		const sections = groupPaymentsByMonth([payment('2026-11-25'), payment('2026-10-30')], today);

		expect(sections.map((section) => section.key)).toEqual(['2026-10', '2026-11']);
	});

	it('на стыке лет добавляет год к заголовку следующего года', () => {
		const sections = groupPaymentsByMonth([payment('2027-01-01'), payment('2026-12-31')], today);

		expect(sections.map((section) => section.title)).toEqual(['Декабрь', 'Январь 2027']);
	});

	it('не создаёт секцию без платежей', () => {
		expect(groupPaymentsByMonth([], today)).toEqual([]);
		expect(groupPaymentsByMonth(filterPayments([payment('2026-12-20')], 'overdue', today), today)).toEqual([]);
	});

	it('суммирует по валютам через « · » с точностью до копеек', () => {
		const [section] = groupPaymentsByMonth(
			[payment('2026-11-25', 85000), payment('2026-11-26', 900), payment('2026-11-27', 24.9, 'EUR')],
			today
		);

		expect(section.sum.replace(/\s/g, ' ')).toBe('85 900,00 ₽ · 24,90 €');
	});

	it('считает 0,1 + 0,2 как 0,30', () => {
		const [section] = groupPaymentsByMonth([payment('2026-11-25', 0.1), payment('2026-11-26', 0.2)], today);

		expect(section.sum.replace(/\s/g, ' ')).toBe('0,30 ₽');
	});

	it('при фильтре суммирует только видимые платежи', () => {
		const visible = filterPayments([payment('2026-11-25', 500), payment('2026-12-20', 700)], 'soon', today);
		const sections = groupPaymentsByMonth(visible, today);

		expect(sections).toHaveLength(1);
		expect(sections[0].sum.replace(/\s/g, ' ')).toBe('500,00 ₽');
	});
});

describe('после оплаты', () => {
	const rent = { ...payment('2026-11-22', 100), id: 'rent', name: 'Аренда офиса' };
	const other = { ...payment('2026-12-10', 50), id: 'other' };
	const paid = { ...rent, due: shiftDueByPeriod(rent.due, rent.repeat) };

	it('переносит платёж в секцию декабря и пересчитывает суммы', () => {
		const before = groupPaymentsByMonth([rent, other], today);
		const after = groupPaymentsByMonth([paid, other], today);

		expect(before.map((section) => [section.title, section.data.length])).toEqual([
			['Ноябрь', 1],
			['Декабрь', 1],
		]);

		expect(after).toHaveLength(1);
		expect(after[0].title).toBe('Декабрь');
		expect(after[0].data.map((item) => item.id)).toEqual(['other', 'rent']);
		expect(after[0].sum).toBe(formatMoney(150, 'RUB'));
	});

	it('убирает платёж из фильтра «Просрочено»', () => {
		expect(filterPayments([rent], 'overdue', today)).toHaveLength(1);
		expect(filterPayments([paid], 'overdue', today)).toHaveLength(0);
	});

	it('пишет текст плашки для повторяющегося платежа', () => {
		expect(formatPaidMessage('Аренда офиса', 'month', '2026-12-22')).toBe(
			'Аренда офиса оплачена. Следующий платёж 22 декабря'
		);
	});

	it('пишет текст плашки по-английски', async () => {
		await i18n.changeLanguage('en');

		expect(formatPaidMessage('Rent & Co.', 'month', '2026-12-22')).toBe(
			'Rent & Co. paid. Next payment on December 22'
		);

		expect(formatPaidMessage('Insurance', 'once', '2026-12-01')).toBe('Insurance paid and archived');

		await i18n.changeLanguage('ru');
	});

	it('пишет текст плашки для разового платежа', () => {
		expect(formatPaidMessage('Страховка автомобиля', 'once', '2026-12-01')).toBe(
			'Страховка автомобиля оплачена и убрана в архив'
		);
	});
});
