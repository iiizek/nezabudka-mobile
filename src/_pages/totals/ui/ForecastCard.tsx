import { View } from 'react-native';

import { AppText } from '@/shared/ui/app-text';
import { Island } from '@/shared/ui/island';
import { createStyles } from '@/shared/ui/theme';

import { formatMonthShort, formatThousands, type IForecastMonth } from '../lib/totals.utils';
import { ForecastBar } from './ForecastBar';
import { RateHint } from './RateHint';

interface IForecastCardProps {
	/** Прогноз по месяцам; `null`, если для платежа нет курса. */
	forecast: IForecastMonth[] | null;
	/** Курсы уже запрашивались: до этого подсказку «нужен курс» не показываем. */
	ready: boolean;
}

/** Остров «Следующие 6 месяцев»: столбики в тысячах рублей. */
export function ForecastCard({ forecast, ready }: IForecastCardProps) {
	const styles = useStyles();
	const max = forecast ? Math.max(...forecast.map((item) => item.rub)) : 0;

	return (
		<Island aria-label='Прогноз на полгода'>
			<View style={styles.header}>
				<AppText variant='label' color='ink2'>
					Следующие 6 месяцев
				</AppText>
				<AppText variant='caption' color='ink3'>
					тыс. ₽
				</AppText>
			</View>
			{forecast ? (
				<View style={styles.bars}>
					{forecast.map((item, index) => (
						<ForecastBar
							key={item.month.getTime()}
							valueLabel={formatThousands(item.rub)}
							monthLabel={formatMonthShort(item.month)}
							ratio={max > 0 ? item.rub / max : 0}
							current={index === 0}
						/>
					))}
				</View>
			) : (
				ready && <RateHint />
			)}
		</Island>
	);
}

const useStyles = createStyles((t) => ({
	header: {
		flexDirection: 'row',
		alignItems: 'baseline',
		justifyContent: 'space-between',
	},
	bars: {
		height: t.size.chartBar + t.space.xl + t.space.xl,
		flexDirection: 'row',
		alignItems: 'flex-end',
		gap: t.space.sm,
	},
}));
