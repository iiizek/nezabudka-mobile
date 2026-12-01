import IconArrowLeft from '@tabler/icons-react-native/IconArrowLeft';
import { router, type NativeStackNavigationOptions } from 'expo-router';

import { IconButton } from '@/shared/ui/icon-button';
import { useTheme } from '@/shared/ui/theme';

/** Возвращает опции шапки экранов стека в стиле приложения. */
export function useStackScreenOptions(): NativeStackNavigationOptions {
	const theme = useTheme();

	return {
		headerStyle: { backgroundColor: theme.colors.canvas },
		headerShadowVisible: false,
		headerTintColor: theme.colors.ink,
		headerTitleStyle: { ...theme.typography.headerTitle, color: theme.colors.ink },
		headerLeft: ({ canGoBack }) =>
			canGoBack ? (
				<IconButton icon={IconArrowLeft} accessibilityLabel='Назад' onPress={() => router.back()} />
			) : null,
	};
}
