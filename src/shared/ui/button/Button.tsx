import { Pressable, type PressableProps } from 'react-native';

import { AppText } from '../app-text';
import { createStyles } from '../theme';

interface IButtonProps extends Omit<PressableProps, 'children' | 'style'> {
	label: string;
	/** `secondary` — второстепенное действие рядом с основным. */
	variant?: 'primary' | 'secondary';
}

/** Основная кнопка: голубой фон, чёрная подпись. Работает внутри `Link asChild`; стиль ссылки не перекрывает стиль кнопки. */
export function Button({ label, variant = 'primary', ...props }: IButtonProps) {
	const styles = useStyles();

	return (
		<Pressable
			accessibilityRole='button'
			{...props}
			style={({ pressed }) => [
				styles.button,
				variant === 'secondary' && styles.secondary,
				pressed && styles.pressed,
			]}
		>
			<AppText variant='button' color={variant === 'secondary' ? 'ink' : 'onPrimary'}>
				{label}
			</AppText>
		</Pressable>
	);
}

const useStyles = createStyles((t) => ({
	button: {
		minHeight: t.size.button,
		justifyContent: 'center',
		alignItems: 'center',
		paddingHorizontal: t.space.lg,
		borderRadius: t.radius.button,
		backgroundColor: t.colors.primary,
	},
	secondary: {
		backgroundColor: t.colors.hover,
	},
	pressed: {
		opacity: t.opacity.pressed,
	},
}));
