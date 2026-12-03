import { View } from 'react-native';
import IconAlertCircleFilled from '@tabler/icons-react-native/IconAlertCircleFilled';
import { LinearGradient } from 'expo-linear-gradient';

import type { ICurrencyTotal, IMonthTotals } from '@/entities/payment';
import { formatMoney, useTranslation } from '@/shared/i18n';
import { AppText } from '@/shared/ui/app-text';
import { Icon } from '@/shared/ui/icons';
import { createStyles, useTheme } from '@/shared/ui/theme';

import { AnimatedAmount } from './AnimatedAmount';

interface IMonthSummaryProps {
	totals: IMonthTotals;
	overdue: ICurrencyTotal[];
}

/** Остров «К оплате в этом месяце»: суммы по валютам, число платежей месяца и просрочка. */
export function MonthSummary({ totals, overdue }: IMonthSummaryProps) {
	// Текст берётся из глобального языка, поэтому результат нельзя кэшировать по пропсам.
	'use no memo';

	const { t } = useTranslation();
	const styles = useStyles();
	const theme = useTheme();

	const overdueText = t('payments.summary.overdue', {
		sums: overdue.map(({ currency, amount }) => formatMoney(amount, currency)).join(', '),
	});

	return (
		<LinearGradient
			colors={[theme.colors.heroStart, theme.colors.heroMid, theme.colors.heroEnd]}
			start={{ x: 0, y: 0 }}
			end={{ x: 1, y: 1 }}
			style={styles.island}
			aria-label={t('payments.summary.title')}
		>
			<View style={styles.header}>
				<AppText variant='captionBold' color='heroInk'>
					{t('payments.summary.title')}
				</AppText>
				{totals.count > 0 && (
					<AppText variant='caption' color='heroInk2'>
						{t('payments.count', { count: totals.count })}
					</AppText>
				)}
			</View>
			{totals.byCurrency.length === 0 ? (
				<AppText color='heroInk2'>{t('payments.summary.none')}</AppText>
			) : (
				<View style={styles.amounts}>
					{totals.byCurrency.map(({ currency, amount }) => (
						<AnimatedAmount key={currency} amount={amount} currency={currency} />
					))}
				</View>
			)}
			{overdue.length > 0 ? (
				<View style={styles.overdue} aria-label={overdueText} accessible>
					<Icon icon={IconAlertCircleFilled} color={theme.colors.onOverdue} size={theme.size.iconSmall} />
					<AppText variant='captionBold' color='onOverdue'>
						{overdueText}
					</AppText>
				</View>
			) : (
				<AppText variant='label' color='heroInk2'>
					{t('payments.summary.noOverdue')}
				</AppText>
			)}
		</LinearGradient>
	);
}

const useStyles = createStyles((t) => ({
	island: {
		gap: t.space.md,
		padding: t.space.lg,
		borderRadius: t.radius.island,
		overflow: 'hidden',
	},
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
	overdue: {
		alignSelf: 'flex-start',
		flexDirection: 'row',
		alignItems: 'center',
		gap: t.space.sm,
		paddingVertical: t.space.xs,
		paddingHorizontal: t.space.md,
		borderRadius: t.radius.field,
		backgroundColor: t.colors.overdue,
	},
}));
