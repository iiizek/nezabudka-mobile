import { createContext, useContext, useMemo } from 'react';
import { type ImageStyle, StyleSheet, type TextStyle, type ViewStyle } from 'react-native';

import { lightTheme, type Theme } from './tokens';

type NamedStyles = Record<string, ViewStyle | TextStyle | ImageStyle>;

/** Контекст текущей схемы оформления; значение задаёт провайдер приложения. */
export const ThemeContext = createContext<Theme>(lightTheme);

/** Возвращает значения оформления текущей схемы. */
export function useTheme(): Theme {
	return useContext(ThemeContext);
}

/** Создаёт хук стилей, которые пересчитываются только при смене схемы. */
export function createStyles<T extends NamedStyles>(factory: (theme: Theme) => T) {
	return function useStyles(): Readonly<T> {
		const theme = useTheme();

		return useMemo(() => StyleSheet.create(factory(theme)), [theme]);
	};
}
