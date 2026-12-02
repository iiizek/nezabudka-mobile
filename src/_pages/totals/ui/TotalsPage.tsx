import IconRefresh from '@tabler/icons-react-native/IconRefresh';
import { ScrollView, View } from 'react-native';

import { getMonthTotals, usePaymentStore } from '@/entities/payment';

import { useTranslation } from '@/shared/i18n';
import { IconButton } from '@/shared/ui/icon-button';
import { ScreenHeader } from '@/shared/ui/screen-header';
import { createStyles } from '@/shared/ui/theme';

import { useRates } from '../lib/hooks/useRates.hook';
import { buildForecast, convertToRub, formatRateNote } from '../lib/totals.utils';
import { ForecastCard } from './ForecastCard';
import { MonthTotalsCard } from './MonthTotalsCard';
import { RatesBanner } from './RatesBanner';
import { RatesCard } from './RatesCard';

/** Экран «Итоги»: сумма месяца в рублях по курсу ЦБ, прогноз на 6 месяцев и курсы. */
export function TotalsPage() {
	// Текст берётся из глобального языка, поэтому результат нельзя кэшировать по пропсам.
	'use no memo';
	const styles = useStyles();
	const { t } = useTranslation();
	const payments = usePaymentStore((state) => state.payments);
	const { result, loading, refresh } = useRates();
	const today = new Date();
	const rates = result?.rates ?? null;
	const summary = convertToRub(getMonthTotals(payments, today).byCurrency, rates);
	const forecast = buildForecast(payments, today, rates);
	const rateNote = formatRateNote(rates, result?.source === 'cache');

	return (
		<View style={styles.root}>
			<ScreenHeader
				title={t('totals.title')}
				actions={
					<IconButton
						icon={IconRefresh}
						accessibilityLabel={t('totals.refresh')}
						color={loading ? 'ink4' : 'ink'}
						disabled={loading}
						aria-busy={loading}
						onPress={() => void refresh()}
					/>
				}
			/>
			<ScrollView contentContainerStyle={styles.content}>
				<RatesBanner result={result} />
				<MonthTotalsCard summary={summary} rateNote={rateNote} ready={result !== null} />
				<ForecastCard forecast={forecast} ready={result !== null} />
				<RatesCard result={result} />
			</ScrollView>
		</View>
	);
}

const useStyles = createStyles((t) => ({
	root: {
		flex: 1,
		padding: t.space.xs,
		backgroundColor: t.colors.canvas,
	},
	content: {
		gap: t.space.xs,
	},
}));
