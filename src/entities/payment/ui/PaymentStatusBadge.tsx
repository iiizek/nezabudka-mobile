import { View } from 'react-native';
import IconBell from '@tabler/icons-react-native/IconBell';
import IconClock from '@tabler/icons-react-native/IconClock';
import IconExclamationMark from '@tabler/icons-react-native/IconExclamationMark';

import { Icon } from '@/shared/ui/icons';
import { createStyles, useTheme } from '@/shared/ui/theme';

import type { PaymentStatusKind } from '../lib/payment-status.utils';
import { paymentStatusPalette } from './payment-status.palette';

const BADGE_SIZE = 18;
const MARK_SIZE = 12;

const markIcons = {
	overdue: IconExclamationMark,
	soon: IconBell,
	later: IconClock,
};

interface IPaymentStatusBadgeProps {
	kind: PaymentStatusKind;
}

/** Рисует цветной круг со знаком статуса; смысл статуса передаёт подпись рядом. */
export function PaymentStatusBadge({ kind }: IPaymentStatusBadgeProps) {
	const theme = useTheme();
	const styles = useStyles();
	const palette = paymentStatusPalette[kind];

	return (
		<View style={[styles.badge, { backgroundColor: theme.colors[palette.fill] }]}>
			<Icon icon={markIcons[kind]} color={theme.colors[palette.mark]} size={MARK_SIZE} />
		</View>
	);
}

const useStyles = createStyles(() => ({
	badge: {
		width: BADGE_SIZE,
		height: BADGE_SIZE,
		borderRadius: BADGE_SIZE / 2,
		justifyContent: 'center',
		alignItems: 'center',
	},
}));
