import type { IPaymentSnapshot } from '@/entities/payment';
import type { IBackupRecord } from '@/shared/api/firebase.api';
import { formatDateTime, i18n } from '@/shared/i18n';

import { backupSchema } from '../model/backup.schema';

/** Сведения о копии, которые видит пользователь. */
export interface IBackupInfo {
	savedAt: Date | null;
	paymentCount: number;
}

/** Собирает документ копии: он одинаков в облаке и в файле. */
export function buildBackupDocument(snapshot: IPaymentSnapshot) {
	return { version: 1, ...snapshot };
}

/** Проверяет документ копии: повреждённый отклоняет, историю без платежа отбрасывает. */
export function parseBackupDocument(raw: unknown): IPaymentSnapshot | null {
	const result = backupSchema.safeParse(raw);

	if (!result.success) return null;

	const { payments, archived, history } = result.data;
	const knownIds = new Set([...payments, ...archived].map((payment) => payment.id));

	return { payments, archived, history: history.filter((entry) => knownIds.has(entry.paymentId)) };
}

/** Достаёт сведения о копии, не проверяя её содержимое. */
export function getBackupInfo({ savedAt, data }: IBackupRecord): IBackupInfo {
	return { savedAt, paymentCount: Array.isArray(data.payments) ? data.payments.length : 0 };
}

/** Описывает копию одной строкой: когда сохранена и сколько в ней платежей. */
export function formatBackupInfo({ savedAt, paymentCount }: IBackupInfo): string {
	const count = i18n.t('payments.count', { count: paymentCount });

	return savedAt ? `${formatDateTime(savedAt)} · ${count}` : count;
}
