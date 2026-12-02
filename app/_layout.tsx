import { Stack } from 'expo-router';

import { AppProviders, useStackScreenOptions } from '@/_app';
import { useTranslation } from '@/shared/i18n';

function RootStack() {
	const screenOptions = useStackScreenOptions();
	const { t } = useTranslation();

	return (
		<Stack screenOptions={screenOptions}>
			<Stack.Screen name='(tabs)' options={{ headerShown: false }} />
			<Stack.Screen name='payment/[id]' options={{ title: t('screens.payment') }} />
			<Stack.Screen name='login' options={{ title: t('screens.cloud'), presentation: 'modal' }} />
			<Stack.Screen
				name='receipt-photo'
				options={{ title: t('screens.receiptPhoto'), presentation: 'fullScreenModal' }}
			/>
		</Stack>
	);
}

export default function RootLayout() {
	return (
		<AppProviders>
			<RootStack />
		</AppProviders>
	);
}
