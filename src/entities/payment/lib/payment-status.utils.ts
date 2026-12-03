import { i18n } from '@/shared/i18n';

export type PaymentStatusKind = 'overdue' | 'soon' | 'later';

export interface IPaymentStatus {
	kind: PaymentStatusKind;
	/** Дней до срока; у просроченного платежа число отрицательное. */
	days: number;
}

const SOON_DAYS = 7;

const MS_PER_DAY = 24 * 60 * 60 * 1000;

// Через UTC, потому что при переводе часов в сутках 23 или 25 часов и деление дало бы дробь.
function toDayNumber(date: Date) {
	return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / MS_PER_DAY;
}

/** Определяет статус платежа по числу дней до срока. */
export function getPaymentStatus(due: Date, today: Date): IPaymentStatus {
	const days = toDayNumber(due) - toDayNumber(today);

	if (days < 0) return { kind: 'overdue', days };

	if (days <= SOON_DAYS) return { kind: 'soon', days };

	return { kind: 'later', days };
}

/** Подписывает статус: «Просрочен на 2 дня», «Сегодня», «Через 3 дня». */
export function formatPaymentStatus({ days }: IPaymentStatus) {
	if (days === 0) return i18n.t('status.today');

	return i18n.t(days < 0 ? 'status.overdue' : 'status.upcoming', { count: Math.abs(days) });
}
