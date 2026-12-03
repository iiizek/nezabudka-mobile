import { type ReactNode, useEffect, useState } from 'react';
import { Appearance, Platform, StyleSheet, useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Exo2_700Bold } from '@expo-google-fonts/exo-2/700Bold';
import { Exo2_800ExtraBold } from '@expo-google-fonts/exo-2/800ExtraBold';
import { Exo2_900Black } from '@expo-google-fonts/exo-2/900Black';
import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';
import { useFonts } from 'expo-font';
import { useLocales } from 'expo-localization';
import { DefaultTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';

import { startCloudSession } from '@/features/cloud-backup';
import { resolveLanguage, resolveScheme, useSettingsStore } from '@/entities/settings';
import { setupNotifications } from '@/shared/api/notifications.api';
import { i18n } from '@/shared/i18n';
import { darkTheme, fontFamily, lightTheme, ThemeContext } from '@/shared/ui/theme';

import { loadSavedData, startPaymentWatchers } from './startup';

void SplashScreen.preventAutoHideAsync();

const fonts = {
	[fontFamily.exo700]: Exo2_700Bold,
	[fontFamily.exo800]: Exo2_800ExtraBold,
	[fontFamily.exo900]: Exo2_900Black,
	[fontFamily.inter400]: Inter_400Regular,
	[fontFamily.inter600]: Inter_600SemiBold,
	[fontFamily.inter700]: Inter_700Bold,
};

const styles = StyleSheet.create({ root: { flex: 1 } });

/** Подключает тему, язык и шрифты; пока данные не загружены, держит сплэш-экран. */
export function AppProviders({ children }: { children: ReactNode }) {
	const [fontsLoaded, fontsError] = useFonts(fonts);
	const [data, setData] = useState<'loading' | 'loaded' | 'failed'>('loading');
	const [languageReady, setLanguageReady] = useState(false);
	const themeMode = useSettingsStore((s) => s.themeMode);
	const savedLanguage = useSettingsStore((s) => s.language);
	const deviceLanguage = useLocales()[0].languageCode;
	const language = resolveLanguage(savedLanguage, deviceLanguage);
	const systemScheme = useColorScheme();
	// Без своих шрифтов приложение работает с системным, поэтому ошибка загрузки его не останавливает.
	const ready = (fontsLoaded || fontsError !== null) && languageReady;

	useEffect(() => {
		void loadSavedData().then((paymentsLoaded) => setData(paymentsLoaded ? 'loaded' : 'failed'));
	}, []);

	useEffect(() => {
		// Выбранный язык известен только после чтения настроек.
		if (data === 'loading') return;

		void i18n.changeLanguage(language).finally(() => setLanguageReady(true));
	}, [data, language]);

	useEffect(() => {
		// Если платежи не прочитались, список пуст, и слежение стёрло бы их файлы, события и уведомления.
		if (data === 'loaded' && languageReady) return startPaymentWatchers();
	}, [data, languageReady]);

	useEffect(() => {
		// Название канала уведомлений видно в настройках Android, поэтому нужен уже выбранный язык.
		if (languageReady) {
			setupNotifications().catch((error) => console.warn('Не удалось настроить уведомления', error));
		}
	}, [languageReady]);

	useEffect(() => {
		// Системные окна и календарь берут тему отсюда; в вебе её поменять нельзя.
		if (Platform.OS !== 'web') Appearance.setColorScheme(themeMode);
	}, [themeMode]);

	useEffect(() => startCloudSession(), []);

	useEffect(() => {
		if (ready) void SplashScreen.hideAsync();
	}, [ready]);

	if (!ready) return null;

	const theme = resolveScheme(themeMode, systemScheme) === 'dark' ? darkTheme : lightTheme;

	const navigationTheme = {
		...DefaultTheme,
		dark: theme.scheme === 'dark',
		colors: {
			...DefaultTheme.colors,
			primary: theme.colors.ink,
			background: theme.colors.canvas,
			card: theme.colors.canvas,
			text: theme.colors.ink,
			border: theme.colors.line,
		},
	};

	return (
		<GestureHandlerRootView style={styles.root}>
			<ThemeContext.Provider value={theme}>
				<ThemeProvider value={navigationTheme}>
					<StatusBar style={theme.scheme === 'dark' ? 'light' : 'dark'} />
					{children}
				</ThemeProvider>
			</ThemeContext.Provider>
		</GestureHandlerRootView>
	);
}
