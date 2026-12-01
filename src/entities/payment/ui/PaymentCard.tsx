import { Pressable, View, type PressableProps } from 'react-native';

import { AppText } from '@/shared/ui/app-text';
import { createStyles } from '@/shared/ui/theme';

import { formatPaymentStatus, getPaymentStatus } from '../lib/payment-status.utils';
import type { Currency } from '../model/payment.types';
import { paymentStatusPalette } from './payment-status.palette';
import { PaymentStatusBadge } from './PaymentStatusBadge';

interface IPaymentCardProps extends Omit<PressableProps, 'children' | 'style'> {
	name: string;
	amount: number;
	currency: Currency;
	due: Date;
}

const dueFormat = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long' });

/** Показывает платёж одной карточкой: название, сумма, статус по сроку и дата срока. */
export function PaymentCard({ name, amount, currency, due, ...props }: IPaymentCardProps) {
	const styles = useStyles();
	const status = getPaymentStatus(due, new Date());
	const palette = paymentStatusPalette[status.kind];
	const statusLabel = formatPaymentStatus(status);
	const amountLabel = new Intl.NumberFormat('ru-RU', { style: 'currency', currency }).format(amount);
	const isOverdue = status.kind === 'overdue';

	return (
		<Pressable
			accessibilityRole='button'
			accessibilityLabel={`${name}, ${amountLabel}, ${statusLabel}`}
			{...props}
			style={({ pressed }) => [styles.card, isOverdue && styles.overdue, pressed && styles.pressed]}
		>
			<View style={styles.row}>
				<AppText variant='cardTitle' style={styles.name}>
					{name}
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
					· {dueFormat.format(due)}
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
