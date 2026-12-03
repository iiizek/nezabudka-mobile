import { View } from 'react-native';

import { useTranslation } from '@/shared/i18n';
import { AppText } from '@/shared/ui/app-text';
import { Island } from '@/shared/ui/island';
import { createStyles } from '@/shared/ui/theme';

import { formatMonthShort, formatThousands, type IForecastMonth } from '../lib/totals.utils';
import { ForecastBar } from './ForecastBar';
import { RateHint } from './RateHint';

interface IForecastCardProps {
	/** `null`, если для какой-то валюты нет курса. */
	forecast: IForecastMonth[] | null;
	/** Пока курсы загружаются, подсказку об их отсутствии показывать рано. */
	ratesLoaded: boolean;
}

export function ForecastCard({ forecast, ratesLoaded }: IForecastCardProps) {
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
			{forecast && (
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
			)}
			{!forecast && ratesLoaded && <RateHint />}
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
