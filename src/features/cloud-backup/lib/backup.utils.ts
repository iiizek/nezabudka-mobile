import type { IPaymentSnapshot } from '@/entities/payment';
import { formatDateTime, i18n } from '@/shared/i18n';

import { backupSchema } from '../model/backup.schema';

/** Сведения о копии в облаке для строки в настройках. */
export interface IBackupInfo {
	savedAt: Date | null;
	paymentCount: number;
}

/** Собирает документ копии из данных телефона. */
export function buildBackupDocument(snapshot: IPaymentSnapshot): Record<string, unknown> {
	return {
		version: 1,
		payments: snapshot.payments,
		archived: snapshot.archived,
		history: snapshot.history,
	};
}

/** Проверяет документ из облака; повреждённый возвращает как `null`, историю без платежа отбрасывает. */
export function parseBackupDocument(raw: unknown): IPaymentSnapshot | null {
	const result = backupSchema.safeParse(raw);

	if (!result.success) return null;

	const { payments, archived, history } = result.data;
	const knownIds = new Set([...payments, ...archived].map((payment) => payment.id));

	return { payments, archived, history: history.filter((entry) => knownIds.has(entry.paymentId)) };
}

/** Достаёт из документа число активных платежей, не проверяя остальное. */
export function getBackupInfo(savedAt: Date | null, raw: Record<string, unknown>): IBackupInfo {
	return { savedAt, paymentCount: Array.isArray(raw.payments) ? raw.payments.length : 0 };
}

/** Строит строку о копии на языке интерфейса: дата и время сохранения и число платежей. */
export function formatBackupInfo(info: IBackupInfo): string {
	const count = i18n.t('payments.count', { count: info.paymentCount });

	return info.savedAt ? `${formatDateTime(info.savedAt)} · ${count}` : count;
}
