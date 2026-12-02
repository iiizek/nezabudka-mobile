import { ActivityIndicator, Pressable, type PressableProps } from 'react-native';

import { AppText } from '../app-text';
import { createStyles, useTheme } from '../theme';

interface IButtonProps extends Omit<PressableProps, 'children' | 'style'> {
	label: string;
	/** `secondary` — второстепенное действие рядом с основным. */
	variant?: 'primary' | 'secondary';
	/** Показывает индикатор вместо подписи и не принимает нажатия. */
	loading?: boolean;
}

/** Основная кнопка: голубой фон, чёрная подпись. Работает внутри `Link asChild`; стиль ссылки не перекрывает стиль кнопки. */
export function Button({ label, variant = 'primary', loading = false, disabled, ...props }: IButtonProps) {
	const theme = useTheme();
	const styles = useStyles();
	const inkColor = variant === 'secondary' ? theme.colors.ink : theme.colors.onPrimary;

	return (
		<Pressable
			accessibilityRole='button'
			accessibilityLabel={label}
			{...props}
			disabled={disabled || loading}
			accessibilityState={{ disabled: disabled || loading, busy: loading }}
			style={({ pressed }) => [
				styles.button,
				variant === 'secondary' && styles.secondary,
				pressed && styles.pressed,
			]}
		>
			{loading ? (
				<ActivityIndicator color={inkColor} />
			) : (
				<AppText variant='button' color={variant === 'secondary' ? 'ink' : 'onPrimary'}>
					{label}
				</AppText>
			)}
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
