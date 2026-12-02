import IconWifiOff from '@tabler/icons-react-native/IconWifiOff';
import { View } from 'react-native';

import { AppText } from '@/shared/ui/app-text';
import { Icon } from '@/shared/ui/icons';
import { createStyles, useTheme } from '@/shared/ui/theme';

import { formatRateDate } from '../lib/totals.utils';
import type { IRatesResult } from '../model/rates.loader';

interface IRatesBannerProps {
	result: IRatesResult | null;
}

/** Плашка «Нет сети»: показывается, когда свежий курс получить не удалось. */
export function RatesBanner({ result }: IRatesBannerProps) {
	const styles = useStyles();
	const theme = useTheme();
	if (!result || result.source === 'network') return null;

	const text =
		result.rates === null
			? 'Нет сети, курсов ЦБ нет. Суммы в валюте не пересчитать.'
			: `Нет сети. Пересчитали по курсу от ${formatRateDate(result.rates.date)}.`;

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
