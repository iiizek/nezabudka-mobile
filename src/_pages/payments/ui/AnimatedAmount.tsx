import { useEffect, useState } from 'react';
import { useAnimatedReaction, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import type { Currency } from '@/entities/payment';
import { formatMoney, useTranslation } from '@/shared/i18n';
import { AppText } from '@/shared/ui/app-text';
import { useTheme } from '@/shared/ui/theme';

interface IAnimatedAmountProps {
	amount: number;
	currency: Currency;
}

/** Показывает сумму в валюте и плавно досчитывает её от прежнего значения до нового. */
export function AnimatedAmount({ amount, currency }: IAnimatedAmountProps) {
	// Текст берётся из глобального языка, поэтому результат нельзя кэшировать по пропсам.
	'use no memo';

	useTranslation();
	const theme = useTheme();
	const reducedMotion = useReducedMotion();
	const progress = useSharedValue(0);
	const [shown, setShown] = useState(0);

	useEffect(() => {
		if (reducedMotion) {
			progress.value = amount;

			return;
		}

		progress.value = withTiming(amount, { duration: theme.duration.slow });
	}, [amount, reducedMotion, progress, theme.duration.slow]);

	useAnimatedReaction(
		() => Math.round(progress.value * 100) / 100,
		(current, previous) => {
			if (current !== previous) scheduleOnRN(setShown, current);
		}
	);

	return (
		<AppText variant='heroAmount' color='heroInk' aria-label={formatMoney(amount, currency)}>
			{formatMoney(reducedMotion ? amount : shown, currency)}
		</AppText>
	);
}
