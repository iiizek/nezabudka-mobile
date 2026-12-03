import { View } from 'react-native';

import { useTranslation } from '@/shared/i18n';
import { AppText } from '@/shared/ui/app-text';
import { Island } from '@/shared/ui/island';
import { createStyles } from '@/shared/ui/theme';

import { formatRateDate, formatRateDelta } from '../lib/totals.utils';
import type { IRatesResult } from '../model/rates.loader';
import { RateLine } from './RateLine';

interface IRatesCardProps {
	result: IRatesResult | null;
}

const CODES = ['USD', 'EUR'] as const;

export function RatesCard({ result }: IRatesCardProps) {
	const styles = useStyles();
	const { t } = useTranslation();
	const rates = result?.rates;

	// Для сохранённого курса важна его дата, а не изменение за день.
	const cachedNote =
		rates && result.source === 'cache' ? t('totals.ratesCachedNote', { date: formatRateDate(rates.date) }) : null;

	return (
		<Island style={styles.island} aria-label={t('totals.ratesA11y')}>
			<View style={styles.header}>
				<AppText variant='label' color='ink2'>
					{t('totals.ratesTitle')}
				</AppText>
				{rates && (
					<AppText variant='caption' color='ink3'>
						{formatRateDate(rates.date)}
					</AppText>
				)}
			</View>
			{rates &&
				CODES.map((code) => (
					<RateLine
						key={code}
						code={code}
						value={rates[code].value}
						note={cachedNote ?? formatRateDelta(rates[code].value, rates[code].previous)}
					/>
				))}
			{result && !rates && (
				<AppText color='ink2' style={styles.empty}>
					{t('totals.noRates')}
				</AppText>
			)}
		</Island>
	);
}

const useStyles = createStyles((t) => ({
	island: {
		gap: 0,
		paddingBottom: t.space.sm,
	},
	header: {
		flexDirection: 'row',
		alignItems: 'baseline',
		justifyContent: 'space-between',
		paddingBottom: t.space.sm,
	},
	empty: {
		paddingBottom: t.space.sm,
	},
}));
