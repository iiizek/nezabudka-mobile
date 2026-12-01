import type { ThemeColors } from '@/shared/ui/theme';

import type { PaymentStatusKind } from '../lib/payment-status.utils';

interface IStatusPalette {
	/** Заливка круга значка. */
	fill: keyof ThemeColors;
	/** Знак внутри круга. */
	mark: keyof ThemeColors;
	/** Цвет подписи статуса. */
	text: keyof ThemeColors;
	/** Вес подписи: просроченный и «скоро» жирные, «позже» обычный. */
	bold: boolean;
}

/** Роли темы для значка и подписи по виду статуса. */
export const paymentStatusPalette: Record<PaymentStatusKind, IStatusPalette> = {
	overdue: { fill: 'overdue', mark: 'onOverdue', text: 'overdueInk', bold: true },
	soon: { fill: 'soon', mark: 'onSoon', text: 'soonInk', bold: true },
	later: { fill: 'later', mark: 'onLater', text: 'ink3', bold: false },
};
