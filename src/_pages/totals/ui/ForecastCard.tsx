import { View } from 'react-native';

import { useTranslation } from '@/shared/i18n';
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
	// Текст берётся из глобального языка, поэтому результат нельзя кэшировать по пропсам.
	'use no memo';

	const styles = useStyles();
	const { t } = useTranslation();
	const max = forecast ? Math.max(...forecast.map((item) => item.rub)) : 0;

	return (
		<Island aria-label={t('totals.forecastA11y')}>
			<View style={styles.header}>
				<AppText variant='label' color='ink2'>
					{t('totals.forecastTitle')}
				</AppText>
				<AppText variant='caption' color='ink3'>
					{t('totals.forecastUnit')}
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
