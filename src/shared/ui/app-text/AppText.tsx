import { Text, type TextProps } from 'react-native';

import { type ThemeColors, type TypographyVariant, useTheme } from '../theme';

interface IAppTextProps extends TextProps {
	variant?: TypographyVariant;
	color?: keyof ThemeColors;
}

/** Текст со шрифтом и цветом из темы. */
export function AppText({ variant = 'body', color = 'ink', style, ...props }: IAppTextProps) {
	const theme = useTheme();

	return <Text style={[theme.typography[variant], { color: theme.colors[color] }, style]} {...props} />;
}
