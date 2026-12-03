import type { Payment } from '@/entities/payment';

import { filterPayments, formatPaidMessage, groupPaymentsByMonth } from './payments.utils';

const today = new Date(2026, 10, 24, 10);

function payment(due: string, values: Partial<Payment> = {}): Payment {
	return {
		id: due,
		name: 'Аренда',
		amount: 100,
		currency: 'RUB',
		due,
		repeat: 'month',
		remindDays: 3,
		note: '',
		...values,
	};
}

describe('список платежей', () => {
	it('фильтры «Скоро» и «Просрочено» отбирают платежи по сроку', () => {
		const payments = ['2026-11-23', '2026-11-24', '2026-12-01', '2026-12-02'].map((due) => payment(due));

		expect(filterPayments(payments, 'soon', today).map(({ due }) => due)).toEqual(['2026-11-24', '2026-12-01']);
		expect(filterPayments(payments, 'overdue', today).map(({ due }) => due)).toEqual(['2026-11-23']);
	});

	it('раскладывает платежи по месяцам в порядке сроков', () => {
		const payments = ['2026-12-03', '2026-11-28', '2026-11-25'].map((due) => payment(due));

		const sections = groupPaymentsByMonth(payments, today);

		expect(sections.map(({ title, data }) => [title, data.map(({ due }) => due)])).toEqual([
			['Ноябрь', ['2026-11-25', '2026-11-28']],
			['Декабрь', ['2026-12-03']],
		]);
	});

	it('добавляет год к месяцу другого года', () => {
		const sections = groupPaymentsByMonth([payment('2026-12-31'), payment('2027-01-01')], today);

		expect(sections.map(({ title }) => title)).toEqual(['Декабрь', 'Январь 2027']);
	});

	it('показывает сумму месяца в каждой валюте', () => {
		const [section] = groupPaymentsByMonth(
			[
				payment('2026-11-25', { amount: 85000 }),
				payment('2026-11-26', { amount: 900 }),
				payment('2026-11-27', { amount: 24.9, currency: 'EUR' }),
			],
			today
		);

		expect(section.sum.replace(/\s/g, ' ')).toBe('85 900,00 ₽ · 24,90 €');
	});
});

describe('сообщение после оплаты', () => {
	it('называет следующий срок, а про разовый платёж говорит, что он в архиве', () => {
		expect(formatPaidMessage(payment('2026-11-22'))).toBe('Аренда оплачена. Следующий платёж 22 декабря');

		expect(formatPaidMessage(payment('2026-11-22', { name: 'Страховка', repeat: 'once' }))).toBe(
			'Страховка оплачена и убрана в архив'
		);
	});
});
