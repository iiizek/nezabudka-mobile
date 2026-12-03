import type { Payment } from '../model/payment.types';

/** Сортирует платежи по сроку; строки `ГГГГ-ММ-ДД` сравниваются так же, как даты. */
export function sortPaymentsByDue(payments: Payment[]): Payment[] {
	return [...payments].sort((a, b) => a.due.localeCompare(b.due));
}
