import { View } from 'react-native';

import { useTranslation } from '@/shared/i18n';
import { AppText } from '@/shared/ui/app-text';
import { Island } from '@/shared/ui/island';
import { createStyles } from '@/shared/ui/theme';

import { formatRubInteger, type IRubTotals } from '../lib/totals.utils';
import { CurrencyRow } from './CurrencyRow';
import { RateHint } from './RateHint';

interface IMonthTotalsCardProps {
	totals: IRubTotals;
	rateNote: string;
	/** Пока курсы загружаются, подсказку об их отсутствии показывать рано. */
	ratesLoaded: boolean;
}

export function MonthTotalsCard({ totals, rateNote, ratesLoaded }: IMonthTotalsCardProps) {
	const styles = useStyles();
	const { t } = useTranslation();
	const total = totals.totalRub === null ? null : formatRubInteger(totals.totalRub);

	return (
		<Island style={styles.island} aria-label={t('totals.monthSummaryA11y')}>
			<AppText variant='label' color='ink2'>
				{t('totals.monthTitle')}
			</AppText>
			{total !== null && (
				<View style={styles.total}>
					<AppText variant='heroAmount' aria-label={t('totals.approx', { total })}>
						≈ {total}
						<AppText variant='heroAmount' color='ink3'>
							{' ₽'}
						</AppText>
					</AppText>
					{rateNote !== '' && (
						<AppText variant='caption' color='ink3'>
							{rateNote}
						</AppText>
					)}
				</View>
			)}
			{total === null && ratesLoaded && <RateHint />}
			<View>
				{totals.rows.map((row) => (
					<CurrencyRow key={row.currency} row={row} />
				))}
			</View>
		</Island>
	);
}

const useStyles = createStyles((t) => ({
	island: {
		gap: t.space.xs,
		paddingBottom: t.space.sm,
	},
	total: {
		gap: t.space.xs,
		paddingBottom: t.space.sm,
	},
}));
