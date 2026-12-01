import { View } from 'react-native';

import type { IMonthTotals } from '@/entities/payment';

import { AppText } from '@/shared/ui/app-text';
import { Island } from '@/shared/ui/island';
import { createStyles } from '@/shared/ui/theme';

import { formatPaymentCount } from '../lib/payments.utils';

interface IMonthSummaryProps {
	totals: IMonthTotals;
}

/** Остров «К оплате в этом месяце»: суммы по валютам и число платежей месяца. */
export function MonthSummary({ totals }: IMonthSummaryProps) {
	const styles = useStyles();

	return (
		<Island accessibilityLabel='К оплате в этом месяце'>
			<View style={styles.header}>
				<AppText variant='captionBold'>К оплате в этом месяце</AppText>
				{totals.count > 0 && (
					<AppText variant='caption' color='ink3'>
						{formatPaymentCount(totals.count)}
					</AppText>
				)}
			</View>
			{totals.byCurrency.length === 0 ? (
				<AppText color='ink2'>В этом месяце платежей нет</AppText>
			) : (
				<View style={styles.amounts}>
					{totals.byCurrency.map(({ currency, amount }) => (
						<AppText key={currency} variant='amount'>
							{new Intl.NumberFormat('ru-RU', { style: 'currency', currency }).format(amount)}
						</AppText>
					))}
				</View>
			)}
		</Island>
	);
}

const useStyles = createStyles((t) => ({
	header: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
		gap: t.space.sm,
	},
	amounts: {
		flexDirection: 'row',
		flexWrap: 'wrap',
		alignItems: 'baseline',
		columnGap: t.space.xl,
		rowGap: t.space.xs,
	},
}));
