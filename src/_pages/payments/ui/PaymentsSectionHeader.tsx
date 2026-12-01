import { View } from 'react-native';

import { AppText } from '@/shared/ui/app-text';
import { createStyles } from '@/shared/ui/theme';

interface IPaymentsSectionHeaderProps {
	title: string;
	sum: string;
}

/** Заголовок секции списка: месяц слева, сумма платежей по валютам справа. */
export function PaymentsSectionHeader({ title, sum }: IPaymentsSectionHeaderProps) {
	const styles = useStyles();

	return (
		<View style={styles.root} accessibilityRole='header'>
			<AppText variant='captionBold' color='ink3'>
				{title}
			</AppText>
			<AppText variant='captionBold' color='ink3' style={styles.sum}>
				{sum}
			</AppText>
		</View>
	);
}

const useStyles = createStyles((t) => ({
	root: {
		flexDirection: 'row',
		alignItems: 'baseline',
		justifyContent: 'space-between',
		gap: t.space.sm,
		paddingHorizontal: t.space.xs,
		paddingTop: t.space.md,
		paddingBottom: t.space.xs,
	},
	sum: {
		flexShrink: 1,
		textAlign: 'right',
	},
}));
