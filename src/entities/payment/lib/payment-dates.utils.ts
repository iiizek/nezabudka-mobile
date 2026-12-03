import type { PaymentRepeat } from '../model/payment.types';

/** Превращает `ГГГГ-ММ-ДД` в полночь этого дня по времени телефона. */
export function parseDay(day: string): Date {
	const [year, month, date] = day.split('-').map(Number);

	return new Date(year, month - 1, date);
}

/** Превращает дату в `ГГГГ-ММ-ДД` по времени телефона. */
export function toDayString(date: Date): string {
	const year = String(date.getFullYear()).padStart(4, '0');
	const month = String(date.getMonth() + 1).padStart(2, '0');
	const day = String(date.getDate()).padStart(2, '0');

	return `${year}-${month}-${day}`;
}

/** Сдвигает срок на один период: 31 января через месяц станет 28 или 29 февраля. */
export function shiftDueByPeriod(due: string, repeat: PaymentRepeat): string {
	const date = parseDay(due);

	if (repeat === 'week') {
		return toDayString(new Date(date.getFullYear(), date.getMonth(), date.getDate() + 7));
	}

	if (repeat === 'once') return due;

	const monthStep = repeat === 'month' ? 1 : 12;
	const target = date.getMonth() + monthStep;
	const lastDay = new Date(date.getFullYear(), target + 1, 0).getDate();

	return toDayString(new Date(date.getFullYear(), target, Math.min(date.getDate(), lastDay)));
}
