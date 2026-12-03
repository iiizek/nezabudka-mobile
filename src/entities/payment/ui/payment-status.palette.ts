import type { ThemeColors } from '@/shared/ui/theme';

import type { PaymentStatusKind } from '../lib/payment-status.utils';

interface IStatusPalette {
	fill: keyof ThemeColors;
	mark: keyof ThemeColors;
	text: keyof ThemeColors;
	bold: boolean;
}

/** Цвета значка и подписи для каждого статуса. */
export const paymentStatusPalette: Record<PaymentStatusKind, IStatusPalette> = {
	overdue: { fill: 'overdue', mark: 'onOverdue', text: 'overdueInk', bold: true },
	soon: { fill: 'soon', mark: 'onSoon', text: 'soonInk', bold: true },
	later: { fill: 'later', mark: 'onLater', text: 'ink3', bold: false },
};
