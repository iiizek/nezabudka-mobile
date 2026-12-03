import {
	getPaymentStatus,
	parseDay,
	type Payment,
	shiftDueByPeriod,
	sortPaymentsByDue,
	sumByCurrency,
} from '@/entities/payment';
import { formatDayMonth, formatMoney, formatMonthName, i18n } from '@/shared/i18n';

export type PaymentFilter = 'all' | 'soon' | 'overdue';

export interface IPaymentSection {
	/** Месяц `ГГГГ-ММ`. */
	key: string;
	title: string;
	/** Суммы по валютам одной строкой. */
	sum: string;
	data: Payment[];
}

/** Оставляет платежи с выбранным статусом. */
export function filterPayments(payments: Payment[], filter: PaymentFilter, today: Date): Payment[] {
	if (filter === 'all') return payments;

	return payments.filter((payment) => getPaymentStatus(parseDay(payment.due), today).kind === filter);
}

/** Считает, сколько платежей подходит под каждый вариант фильтра. */
export function countByFilter(payments: Payment[], today: Date): Record<PaymentFilter, number> {
	return {
		all: payments.length,
		soon: filterPayments(payments, 'soon', today).length,
		overdue: filterPayments(payments, 'overdue', today).length,
	};
}

function formatMonthTitle(key: string, today: Date): string {
	const [year, month] = key.split('-').map(Number);
	const name = formatMonthName(new Date(year, month - 1, 1), 'long');
	const title = name.charAt(0).toUpperCase() + name.slice(1);

	return year === today.getFullYear() ? title : `${title} ${year}`;
}

function formatSectionSum(payments: Payment[]): string {
	return sumByCurrency(payments)
		.map(({ currency, amount }) => formatMoney(amount, currency))
		.join(' · ');
}

/** Группирует платежи по месяцам в порядке сроков. */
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

/** Собирает текст плашки после оплаты: когда платить снова или что платёж ушёл в архив. */
export function formatPaidMessage({ name, due, repeat }: Payment): string {
	if (repeat === 'once') return i18n.t('payments.paidOnce', { name });

	return i18n.t('payments.paidNext', { name, date: formatDayMonth(parseDay(shiftDueByPeriod(due, repeat))) });
}
