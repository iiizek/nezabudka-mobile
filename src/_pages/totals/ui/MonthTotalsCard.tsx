import { View } from 'react-native';

import { AppText } from '@/shared/ui/app-text';
import { Island } from '@/shared/ui/island';
import { createStyles } from '@/shared/ui/theme';

import { formatRubInteger, type IMonthSummary } from '../lib/totals.utils';
import { CurrencyRow } from './CurrencyRow';
import { RateHint } from './RateHint';

interface IMonthTotalsCardProps {
	summary: IMonthSummary;
	/** Подпись, по какому курсу посчитан итог. */
	rateNote: string;
	/** Курсы уже запрашивались: до этого подсказку «нужен курс» не показываем. */
	ready: boolean;
}

/** Остров «К оплате в этом месяце, всё в рублях»: итог в рублях и строки по валютам. */
export function MonthTotalsCard({ summary, rateNote, ready }: IMonthTotalsCardProps) {
	const styles = useStyles();
	const { totalRub, rows } = summary;
	const total = totalRub === null ? '' : formatRubInteger(Math.round(totalRub));

	return (
		<Island style={styles.island} aria-label='Итог месяца'>
			<AppText variant='label' color='ink2'>
				К оплате в этом месяце, всё в рублях
			</AppText>
			{totalRub !== null ? (
				<View style={styles.total}>
					<AppText variant='heroAmount' aria-label={`Примерно ${total} рублей`}>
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
			) : (
				ready && <RateHint />
			)}
			<View>
				{rows.map((row) => (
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
