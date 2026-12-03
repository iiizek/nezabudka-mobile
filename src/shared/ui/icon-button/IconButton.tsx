import { Pressable, type PressableProps } from 'react-native';

import { Icon, type IconComponent } from '../icons';
import { createStyles, type ThemeColors, useTheme } from '../theme';

interface IIconButtonProps extends Omit<PressableProps, 'children' | 'style'> {
	icon: IconComponent;
	/** Подпись для экранного диктора: у кнопки нет видимого текста. */
	accessibilityLabel: string;
	/** Вид: основная (голубой фон) или без фона. */
	variant?: 'primary' | 'plain';
	color?: keyof ThemeColors;
}

/** Кнопка с одной иконкой и областью нажатия не меньше 44×44. */
export function IconButton({ icon, variant = 'plain', color, ...props }: IIconButtonProps) {
	const theme = useTheme();
	const styles = useStyles();
	const iconColor = color ?? (variant === 'primary' ? 'onPrimary' : 'ink');

	return (
		<Pressable
			accessibilityRole='button'
			{...props}
			style={({ pressed }) => [
				styles.button,
				variant === 'primary' && styles.primary,
				pressed && (variant === 'primary' ? styles.pressedPrimary : styles.pressedPlain),
			]}
		>
			<Icon icon={icon} color={theme.colors[iconColor]} />
		</Pressable>
	);
}

const useStyles = createStyles((t) => ({
	button: {
		width: t.size.touch,
		height: t.size.touch,
		justifyContent: 'center',
		alignItems: 'center',
		borderRadius: t.radius.button,
	},
	primary: {
		backgroundColor: t.colors.primary,
	},
	pressedPrimary: {
		opacity: t.opacity.pressed,
	},
	pressedPlain: {
		backgroundColor: t.colors.hover,
	},
}));
