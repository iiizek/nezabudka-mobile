/** Валюта платежа. */
export type Currency = 'RUB' | 'USD' | 'EUR';

/** Как часто платёж повторяется. */
export type PaymentRepeat = 'once' | 'week' | 'month' | 'year';

/** За сколько дней до срока напомнить о платеже. */
export type RemindDays = 0 | 1 | 3 | 7;

export interface Payment {
	id: string;
	name: string;
	amount: number;
	currency: Currency;
	/** Срок как календарный день `ГГГГ-ММ-ДД` без времени и часового пояса. */
	due: string;
	repeat: PaymentRepeat;
	remindDays: RemindDays;
	note: string;
}

/** Значения платежа без идентификатора: то, что вводит форма. */
export type PaymentValues = Omit<Payment, 'id'>;

/** Запись об оплате платежа; `previousDue` нужен для отмены, потому что сдвиг месяца необратим. */
export interface IPaymentHistoryEntry {
	id: string;
	paymentId: string;
	/** День оплаты как `ГГГГ-ММ-ДД`. */
	paidOn: string;
	amount: number;
	currency: Currency;
	/** Срок платежа до отметки оплаты. */
	previousDue: string;
}
