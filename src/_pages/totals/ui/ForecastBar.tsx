import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

import { useTranslation } from '@/shared/i18n';
import { AppText } from '@/shared/ui/app-text';
import { createStyles, useTheme } from '@/shared/ui/theme';

interface IForecastBarProps {
	/** Подпись над столбиком, тысячи рублей. */
	valueLabel: string;
	monthLabel: string;
	/** Доля от наибольшего значения, от 0 до 1. */
	ratio: number;
	current: boolean;
}

/** Столбик прогноза: высота плавно растёт, при «уменьшить движение» сразу конечная. */
export function ForecastBar({ valueLabel, monthLabel, ratio, current }: IForecastBarProps) {
	const styles = useStyles();
	const theme = useTheme();
	const { t } = useTranslation();
	const reducedMotion = useReducedMotion();
	const target = ratio * theme.size.chartBar;
	const height = useSharedValue(0);

	useEffect(() => {
		height.value = reducedMotion ? target : withTiming(target, { duration: theme.duration.slow });
	}, [height, reducedMotion, target, theme.duration.slow]);

	const barStyle = useAnimatedStyle(() => ({ height: height.value }));
	const variant = current ? 'captionBold' : 'caption';
	const color = current ? 'ink' : 'ink3';

	return (
		<View
			style={styles.column}
			accessible
			aria-label={t('totals.forecastBarA11y', { month: monthLabel, value: valueLabel })}
		>
			<AppText variant={variant} color={color}>
				{valueLabel}
			</AppText>
			<Animated.View style={[styles.bar, current ? styles.current : styles.other, barStyle]} />
			<AppText variant={variant} color={color}>
				{monthLabel}
			</AppText>
		</View>
	);
}

const useStyles = createStyles((t) => ({
	column: {
		flex: 1,
		alignItems: 'center',
		justifyContent: 'flex-end',
		gap: t.space.xs,
	},
	bar: {
		width: '100%',
		borderTopLeftRadius: t.radius.field,
		borderTopRightRadius: t.radius.field,
		borderBottomLeftRadius: t.space.xs,
		borderBottomRightRadius: t.space.xs,
	},
	current: {
		backgroundColor: t.colors.primary,
	},
	other: {
		backgroundColor: t.colors.accentSoft,
	},
}));
