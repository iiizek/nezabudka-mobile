import type { ReactNode } from 'react';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';

import { useTheme } from '@/shared/ui/theme';

const MAX_STAGGER_INDEX = 8;
const STAGGER_MS = 40;

interface IPaymentCardAppearProps {
	index: number;
	/** Пока окно появления открыто, карточка проявляется; позже монтируется сразу. */
	active: boolean;
	children: ReactNode;
}

/** Проявляет карточку снизу с задержкой по номеру, если окно появления открыто. */
export function PaymentCardAppear({ index, active, children }: IPaymentCardAppearProps) {
	const theme = useTheme();
	const reducedMotion = useReducedMotion();

	const entering =
		active && !reducedMotion
			? FadeInDown.duration(theme.duration.base).delay(Math.min(index, MAX_STAGGER_INDEX) * STAGGER_MS)
			: undefined;

	return <Animated.View entering={entering}>{children}</Animated.View>;
}
