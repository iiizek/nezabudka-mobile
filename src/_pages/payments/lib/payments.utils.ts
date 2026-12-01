import { getPaymentStatus, parseDay, sortPaymentsByDue, sumByCurrency } from '@/entities/payment';
import type { Payment, PaymentRepeat } from '@/entities/payment';

/** Подписывает число платежей с нужной формой слова: 1 платёж, 2 платежа, 5 платежей. */
export function formatPaymentCount(count: number): string {
	const lastTwo = count % 100;
	const last = count % 10;

	if (lastTwo >= 11 && lastTwo <= 14) return `${count} платежей`;
	if (last === 1) return `${count} платёж`;
	if (last >= 2 && last <= 4) return `${count} платежа`;
	return `${count} платежей`;
}

export type PaymentFilter = 'all' | 'soon' | 'overdue';

export interface IPaymentSection {
	/** Месяц срока как `ГГГГ-ММ`. */
	key: string;
	title: string;
	/** Сумма платежей секции по валютам через « · ». */
	sum: string;
	data: Payment[];
}

/** Оставляет платежи, подходящие под фильтр; статус берётся из `getPaymentStatus`. */
export function filterPayments(payments: Payment[], filter: PaymentFilter, today: Date): Payment[] {
	if (filter === 'all') return payments;
	return payments.filter((payment) => getPaymentStatus(parseDay(payment.due), today).kind === filter);
}

/** Считает платежи для подписей фильтра независимо от выбранного варианта. */
export function countByFilter(payments: Payment[], today: Date): Record<PaymentFilter, number> {
	return {
		all: payments.length,
		soon: filterPayments(payments, 'soon', today).length,
		overdue: filterPayments(payments, 'overdue', today).length,
	};
}

function formatMonthTitle(key: string, today: Date): string {
	const [year, month] = key.split('-').map(Number);
	const name = new Intl.DateTimeFormat('ru-RU', { month: 'long' }).format(new Date(year, month - 1, 1));
	const title = name.charAt(0).toUpperCase() + name.slice(1);

	return year === today.getFullYear() ? title : `${title} ${year}`;
}

function formatSectionSum(payments: Payment[]): string {
	return sumByCurrency(payments)
		.map(({ currency, amount }) => new Intl.NumberFormat('ru-RU', { style: 'currency', currency }).format(amount))
		.join(' · ');
}

/** Группирует платежи по месяцу срока: месяцы и платежи внутри по возрастанию, пустых секций нет. */
export function groupPaymentsByMonth(payments: Payment[], today: Date): IPaymentSection[] {
	const groups = new Map<string, Payment[]>();

	for (const payment of sortPaymentsByDue(payments)) {
		const key = payment.due.slice(0, 7);
		groups.set(key, [...(groups.get(key) ?? []), payment]);
	}

	return [...groups].map(([key, data]) => ({
		key,
		title: formatMonthTitle(key, today),
		sum: formatSectionSum(data),
		data,
	}));
}

const dueFormat = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long' });

/** Собирает текст плашки после оплаты: новый срок или сообщение об архиве для разового платежа. */
export function formatPaidMessage(name: string, repeat: PaymentRepeat, nextDue: string): string {
	if (repeat === 'once') return `${name} оплачена и убрана в архив`;
	return `${name} оплачена. Следующий платёж ${dueFormat.format(parseDay(nextDue))}`;
}
