import { type ReactNode, useEffect, useState } from 'react';
import { StyleSheet, useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Exo2_700Bold } from '@expo-google-fonts/exo-2/700Bold';
import { Exo2_800ExtraBold } from '@expo-google-fonts/exo-2/800ExtraBold';
import { Exo2_900Black } from '@expo-google-fonts/exo-2/900Black';
import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';
import { useFonts } from 'expo-font';
import { useLocales } from 'expo-localization';
import { DefaultTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';

import { startCalendarSync } from '@/features/calendar-sync';
import { startCloudSession } from '@/features/cloud-backup';
import { startPaymentNotifications } from '@/features/payment-notifications';
import { startReceiptPhotosCleanup } from '@/features/receipt-photos';
import { startVoiceNotesCleanup } from '@/features/voice-notes';
import { initPaymentStorage } from '@/entities/payment';
import { resolveLanguage, resolveScheme, useSettingsHydrated, useSettingsStore } from '@/entities/settings';
import { i18n } from '@/shared/i18n';
import { darkTheme, fontFamily, lightTheme, ThemeContext } from '@/shared/ui/theme';

void SplashScreen.preventAutoHideAsync();

const fonts = {
	[fontFamily.exo700]: Exo2_700Bold,
	[fontFamily.exo800]: Exo2_800ExtraBold,
	[fontFamily.exo900]: Exo2_900Black,
	[fontFamily.inter400]: Inter_400Regular,
	[fontFamily.inter500]: Inter_500Medium,
	[fontFamily.inter600]: Inter_600SemiBold,
	[fontFamily.inter700]: Inter_700Bold,
};

const styles = StyleSheet.create({ root: { flex: 1 } });

/** Подключает тему, язык и шрифты; пока они, настройки и платежи не загружены, приложение остаётся на сплэш-экране. */
export function AppProviders({ children }: { children: ReactNode }) {
	const [fontsLoaded, fontsError] = useFonts(fonts);
	const settingsReady = useSettingsHydrated();
	const [paymentsReady, setPaymentsReady] = useState(false);
	const [languageReady, setLanguageReady] = useState(false);
	const themeMode = useSettingsStore((s) => s.themeMode);
	const savedLanguage = useSettingsStore((s) => s.language);
	const deviceLanguage = useLocales()[0].languageCode;
	const language = resolveLanguage(savedLanguage, deviceLanguage);
	const systemScheme = useColorScheme();
	// При ошибке загрузки шрифтов открываемся с системным, а не держим сплэш бесконечно.
	const ready = (fontsLoaded || fontsError != null) && settingsReady && paymentsReady && languageReady;

	useEffect(() => {
		void initPaymentStorage().then(() => setPaymentsReady(true));
	}, []);

	useEffect(() => {
		// Язык применяется только после чтения настроек, чтобы первый кадр сразу был на нужном языке.
		if (!settingsReady) return;

		void i18n.changeLanguage(language).finally(() => setLanguageReady(true));
	}, [settingsReady, language]);

	useEffect(() => {
		startCloudSession();
	}, []);

	useEffect(() => {
		startCalendarSync();
	}, []);

	useEffect(() => {
		// Очистка стартует после чтения базы: пока платежи не загружены, заметки и фото выглядели бы осиротевшими.
		if (paymentsReady) {
			startVoiceNotesCleanup();
			startReceiptPhotosCleanup();
		}
	}, [paymentsReady]);

	useEffect(() => {
		// Слежение стартует после чтения платежей, флага и языка: иначе пустой стор отменил бы набор, а тексты вышли бы на старом языке.
		if (paymentsReady && settingsReady && languageReady) startPaymentNotifications();
	}, [paymentsReady, settingsReady, languageReady]);

	useEffect(() => {
		if (ready) {
			void SplashScreen.hideAsync();
		}
	}, [ready]);

	if (!ready) {
		return null;
	}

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
