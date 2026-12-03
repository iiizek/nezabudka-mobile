import { View } from 'react-native';
import Animated, { type SharedValue, useAnimatedStyle } from 'react-native-reanimated';

import { AppText } from '@/shared/ui/app-text';
import { Icon, type IconComponent } from '@/shared/ui/icons';
import { createStyles, useTheme } from '@/shared/ui/theme';

interface ISwipeActionProps {
	side: 'left' | 'right';
	width: number;
	/** Сдвиг карточки: вправо положительный, влево отрицательный. */
	offset: SharedValue<number>;
	icon: IconComponent;
	label: string;
}

/** Цветная подложка, которую открывает сдвинутая карточка. */
export function SwipeAction({ side, width, offset, icon, label }: ISwipeActionProps) {
	const theme = useTheme();
	const styles = useStyles();
	const color = side === 'left' ? 'onPaid' : 'onOverdue';

	const { island: cornerRadius } = theme.radius;

	// Подложка заходит под карточку ровно на её скругление: так за углом не виден фон экрана,
	// а вдоль остальных краёв карточки не просвечивает цвет.
	const openedStyle = useAnimatedStyle(() => {
		const opened = side === 'left' ? offset.get() : -offset.get();

		return { width: opened > 0 ? opened + cornerRadius : 0 };
	});

	return (
		<Animated.View style={[styles.root, styles[side], openedStyle]} aria-hidden>
			<View style={[styles.label, { width }]}>
				<Icon icon={icon} color={theme.colors[color]} />
				<AppText variant='label' color={color}>
					{label}
				</AppText>
			</View>
		</Animated.View>
	);
}

const useStyles = createStyles((t) => ({
	root: {
		position: 'absolute',
		top: 0,
		bottom: 0,
		overflow: 'hidden',
	},
	left: {
		left: 0,
		alignItems: 'flex-start',
		backgroundColor: t.colors.paid,
	},
	right: {
		right: 0,
		alignItems: 'flex-end',
		backgroundColor: t.colors.overdue,
	},
	label: {
		flex: 1,
		alignItems: 'center',
		justifyContent: 'center',
		gap: t.space.xs,
	},
}));
