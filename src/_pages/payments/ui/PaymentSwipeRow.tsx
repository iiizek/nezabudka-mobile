import type { ReactNode } from 'react';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import IconCheck from '@tabler/icons-react-native/IconCheck';
import IconTrash from '@tabler/icons-react-native/IconTrash';

import { useTranslation } from '@/shared/i18n';
import { createStyles } from '@/shared/ui/theme';

import { SwipeAction } from './SwipeAction';

const ACTION_WIDTH = 100;

interface IPaymentSwipeRowProps {
	onPay: () => void;
	/** `close` возвращает карточку на место, если пользователь передумал удалять. */
	onRequestDelete: (close: () => void) => void;
	children: ReactNode;
}

/** Свайп вправо отмечает оплату, свайп влево просит удалить. */
export function PaymentSwipeRow({ onPay, onRequestDelete, children }: IPaymentSwipeRowProps) {
	const styles = useStyles();
	const { t } = useTranslation();
	const offset = useSharedValue(0);
	const cardStyle = useAnimatedStyle(() => ({ transform: [{ translateX: offset.get() }] }));

	const requestDelete = () => onRequestDelete(() => offset.set(withTiming(0)));

	const swipe = usePanGesture({
		// Карточка сдвигается только от движения вбок, а движение вверх или вниз достаётся прокрутке списка.
		activeOffsetX: [-15, 15],
		failOffsetY: [-10, 10],
		onUpdate: ({ translationX }) => {
			offset.set(Math.max(-ACTION_WIDTH, Math.min(translationX, ACTION_WIDTH)));
		},
		onDeactivate: ({ canceled }) => {
			const deleting = !canceled && offset.get() < -ACTION_WIDTH / 2;
			const paying = !canceled && offset.get() > ACTION_WIDTH / 2;

			// Пока пользователь подтверждает удаление, карточка остаётся сдвинутой.
			offset.set(withTiming(deleting ? -ACTION_WIDTH : 0));

			if (deleting) scheduleOnRN(requestDelete);

			if (paying) scheduleOnRN(onPay);
		},
	});

	return (
		<GestureDetector gesture={swipe}>
			<Animated.View style={styles.row}>
				<SwipeAction
					side='left'
					width={ACTION_WIDTH}
					offset={offset}
					icon={IconCheck}
					label={t('payments.paid')}
				/>
				<SwipeAction
					side='right'
					width={ACTION_WIDTH}
					offset={offset}
					icon={IconTrash}
					label={t('common.delete')}
				/>
				<Animated.View style={cardStyle}>{children}</Animated.View>
			</Animated.View>
		</GestureDetector>
	);
}

const useStyles = createStyles((t) => ({
	row: {
		borderRadius: t.radius.island,
		overflow: 'hidden',
	},
}));
