export type PaymentStatusKind = 'overdue' | 'soon' | 'later';

export interface IPaymentStatus {
	kind: PaymentStatusKind;
	/** Дней до срока: отрицательное число для просроченного платежа, 0 для срока сегодня. */
	days: number;
}

/** Сколько дней до срока включительно считается «скоро». */
const SOON_DAYS = 7;

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** Номер календарного дня без времени суток: через UTC, чтобы летнее время не сдвигало границу. */
function toDayNumber(date: Date) {
	return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / MS_PER_DAY;
}

/** Определяет статус платежа по разнице календарных дней между сроком и сегодняшним днём. */
export function getPaymentStatus(due: Date, today: Date): IPaymentStatus {
	const days = toDayNumber(due) - toDayNumber(today);

	if (days < 0) return { kind: 'overdue', days };
	if (days <= SOON_DAYS) return { kind: 'soon', days };
	return { kind: 'later', days };
}

/** Подбирает форму слова «день» для числа: 1 день, 2 дня, 5 дней. */
function pluralizeDays(count: number) {
	const lastTwo = count % 100;
	const last = count % 10;

	if (lastTwo >= 11 && lastTwo <= 14) return 'дней';
	if (last === 1) return 'день';
	if (last >= 2 && last <= 4) return 'дня';
	return 'дней';
}

/** Строит подпись статуса: «Просрочен на 2 дня», «Сегодня», «Через 3 дня». */
export function formatPaymentStatus({ days }: IPaymentStatus) {
	if (days === 0) return 'Сегодня';

	const count = Math.abs(days);
	const amount = `${count} ${pluralizeDays(count)}`;

	return days < 0 ? `Просрочен на ${amount}` : `Через ${amount}`;
}
