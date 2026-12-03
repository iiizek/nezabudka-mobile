export const currencies = ['RUB', 'USD', 'EUR'] as const;
export const repeats = ['once', 'week', 'month', 'year'] as const;

/** За сколько дней до срока можно напомнить о платеже. */
export const remindDayOptions = [0, 1, 3, 7] as const;

export type Currency = (typeof currencies)[number];
export type PaymentRepeat = (typeof repeats)[number];
export type RemindDays = (typeof remindDayOptions)[number];

export interface Payment {
	id: string;
	name: string;
	amount: number;
	currency: Currency;
	/** Календарный день `ГГГГ-ММ-ДД` без времени и часового пояса. */
	due: string;
	repeat: PaymentRepeat;
	remindDays: RemindDays;
	note: string;
}

export type PaymentValues = Omit<Payment, 'id'>;

export interface IPaymentHistoryEntry {
	id: string;
	paymentId: string;
	/** День оплаты `ГГГГ-ММ-ДД`. */
	paidOn: string;
	amount: number;
	currency: Currency;
	/** Нужен для отмены: сроки 28 и 31 января оба сдвигаются на 28 февраля, и назад их не различить. */
	previousDue: string;
}

/** Все данные о платежах, которые хранятся в базе и попадают в копию. */
export interface IPaymentSnapshot {
	payments: Payment[];
	/** Оплаченные разовые платежи: из списка они уходят, но остаются для отмены и копии. */
	archived: Payment[];
	history: IPaymentHistoryEntry[];
}
