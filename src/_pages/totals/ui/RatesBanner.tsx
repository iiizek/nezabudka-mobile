import { View } from 'react-native';
import IconWifiOff from '@tabler/icons-react-native/IconWifiOff';

import { useTranslation } from '@/shared/i18n';
import { AppText } from '@/shared/ui/app-text';
import { Icon } from '@/shared/ui/icons';
import { createStyles, useTheme } from '@/shared/ui/theme';

import { formatRateDate } from '../lib/totals.utils';
import type { IRatesResult } from '../model/rates.loader';

interface IRatesBannerProps {
	result: IRatesResult | null;
}

export function RatesBanner({ result }: IRatesBannerProps) {
	const styles = useStyles();
	const { t } = useTranslation();
	const theme = useTheme();

	if (!result || result.source === 'network') return null;

	const text = result.rates
		? t('totals.bannerCached', { date: formatRateDate(result.rates.date) })
		: t('totals.bannerNoRates');

	return (
		<View style={styles.banner} accessibilityRole='alert'>
			<Icon icon={IconWifiOff} color={theme.colors.onSoon} />
			<AppText variant='label' color='onSoon' style={styles.text}>
				{text}
			</AppText>
		</View>
	);
}

const useStyles = createStyles((t) => ({
	banner: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: t.space.md,
		padding: t.space.md,
		borderRadius: t.radius.button,
		backgroundColor: t.colors.soon,
	},
	text: {
		flex: 1,
	},
}));
