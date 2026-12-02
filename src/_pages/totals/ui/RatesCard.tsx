import { View } from 'react-native';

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

/** Остров «Курсы ЦБ РФ»: курс доллара и евро и изменение за день или дата сохранённого курса. */
export function RatesCard({ result }: IRatesCardProps) {
	const styles = useStyles();
	const rates = result?.rates ?? null;

	return (
		<Island style={styles.island} aria-label='Курсы ЦБ'>
			<View style={styles.header}>
				<AppText variant='label' color='ink2'>
					Курсы ЦБ РФ
				</AppText>
				{rates && (
					<AppText variant='caption' color='ink3'>
						{formatRateDate(rates.date)}
					</AppText>
				)}
			</View>
			{rates
				? CODES.map((code) => (
						<RateLine
							key={code}
							code={code}
							rate={rates[code]}
							note={
								result?.source === 'cache'
									? `от ${formatRateDate(rates.date)}`
									: formatRateDelta(rates[code].value, rates[code].previous)
							}
						/>
					))
				: result && (
						<AppText color='ink2' style={styles.empty}>
							Курсов ЦБ нет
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
