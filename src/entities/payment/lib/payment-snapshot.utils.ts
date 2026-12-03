import type { IPaymentSnapshot } from '../model/payment.types';

/** Проверяет, что сохранять нечего; история без платежей не бывает. */
export function isSnapshotEmpty({ payments, archived }: IPaymentSnapshot): boolean {
	return payments.length === 0 && archived.length === 0;
}
