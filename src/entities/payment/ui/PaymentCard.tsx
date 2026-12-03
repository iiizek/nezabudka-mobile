import { Pressable, View } from 'react-native';

import { formatDayMonth, formatMoney } from '@/shared/i18n';
import { AppText } from '@/shared/ui/app-text';
import { createStyles } from '@/shared/ui/theme';

import { parseDay } from '../lib/payment-dates.utils';
import { formatPaymentStatus, getPaymentStatus } from '../lib/payment-status.utils';
import type { Payment } from '../model/payment.types';
import { paymentStatusPalette } from './payment-status.palette';
import { PaymentStatusBadge } from './PaymentStatusBadge';

interface IPaymentCardProps {
	payment: Payment;
	today: Date;
	onPress: () => void;
}

export function PaymentCard({ payment, today, onPress }: IPaymentCardProps) {
	const styles = useStyles();
	const due = parseDay(payment.due);
	const status = getPaymentStatus(due, today);
	const palette = paymentStatusPalette[status.kind];
	const statusLabel = formatPaymentStatus(status);
	const amountLabel = formatMoney(payment.amount, payment.currency);
	const isOverdue = status.kind === 'overdue';

	return (
		<Pressable
			accessibilityRole='button'
			accessibilityLabel={`${payment.name}, ${amountLabel}, ${statusLabel}`}
			onPress={onPress}
			style={({ pressed }) => [styles.card, isOverdue && styles.overdue, pressed && styles.pressed]}
		>
			<View style={styles.row}>
				<AppText variant='cardTitle' style={styles.name}>
					{payment.name}
				</AppText>
				<AppText variant='amount' color={isOverdue ? 'overdueInk' : 'ink'}>
					{amountLabel}
				</AppText>
			</View>
			<View style={styles.statusRow}>
				<PaymentStatusBadge kind={status.kind} />
				<AppText variant={palette.bold ? 'captionBold' : 'caption'} color={palette.text}>
					{statusLabel}
				</AppText>
				<AppText variant='caption' color='ink3'>
					· {formatDayMonth(due)}
				</AppText>
			</View>
		</Pressable>
	);
}

const useStyles = createStyles((t) => ({
	card: {
		gap: t.space.sm,
		paddingVertical: t.space.md,
		paddingHorizontal: t.space.lg,
		borderRadius: t.radius.island,
		borderWidth: t.border.card,
		borderColor: 'transparent',
		backgroundColor: t.colors.island,
	},
	overdue: {
		borderColor: t.colors.overdue,
	},
	pressed: {
		backgroundColor: t.colors.hover,
	},
	row: {
		flexDirection: 'row',
		alignItems: 'baseline',
		justifyContent: 'space-between',
		gap: t.space.md,
	},
	name: {
		flexShrink: 1,
	},
	statusRow: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: t.space.sm,
	},
}));
