import type { Payment } from '../model/payment.types';

/** Возвращает новый список платежей по возрастанию срока; формат `ГГГГ-ММ-ДД` сравнивается как строка. */
export function sortPaymentsByDue(payments: Payment[]): Payment[] {
	return [...payments].sort((a, b) => a.due.localeCompare(b.due));
}
