import { ActivityIndicator, Pressable, type PressableProps } from 'react-native';

import { AppText } from '../app-text';
import { createStyles, useTheme } from '../theme';

/** Фон и подпись каждого вида: подпись должна читаться на своём фоне. */
const variantColors = {
	primary: { background: 'primary', label: 'onPrimary' },
	secondary: { background: 'hover', label: 'ink' },
	danger: { background: 'overdue', label: 'onOverdue' },
} as const;

interface IButtonProps extends Omit<PressableProps, 'children' | 'style'> {
	label: string;
	variant?: keyof typeof variantColors;
	/** Показывает индикатор вместо подписи и не принимает нажатия. */
	loading?: boolean;
}

export function Button({ label, variant = 'primary', loading = false, disabled, ...props }: IButtonProps) {
	const theme = useTheme();
	const styles = useStyles();
	const colors = variantColors[variant];

	return (
		<Pressable
			accessibilityRole='button'
			accessibilityLabel={label}
			// Link asChild передаёт кнопке свой style, поэтому её собственный style стоит ниже.
			{...props}
			disabled={disabled || loading}
			accessibilityState={{ disabled: disabled || loading, busy: loading }}
			style={({ pressed }) => [
				styles.button,
				{ backgroundColor: theme.colors[colors.background] },
				pressed && styles.pressed,
			]}
		>
			{loading ? (
				<ActivityIndicator color={theme.colors[colors.label]} />
			) : (
				<AppText variant='button' color={colors.label}>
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
	},
	pressed: {
		opacity: t.opacity.pressed,
	},
}));
