import { Text, type TextProps } from 'react-native';

import { type ThemeColors, type TypographyVariant, useTheme } from '../theme';

interface IAppTextProps extends TextProps {
	variant?: TypographyVariant;
	/** Цветовая роль текста из схемы оформления. */
	color?: keyof ThemeColors;
}

/** Текст приложения: шрифт и размер по роли типографики, цвет по роли схемы. */
export function AppText({ variant = 'body', color = 'ink', style, ...props }: IAppTextProps) {
	const theme = useTheme();

	return <Text style={[theme.typography[variant], { color: theme.colors[color] }, style]} {...props} />;
}
