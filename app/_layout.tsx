import { Stack } from 'expo-router';

import { AppProviders, useStackScreenOptions } from '@/_app';

function RootStack() {
	const screenOptions = useStackScreenOptions();

	return (
		<Stack screenOptions={screenOptions}>
			<Stack.Screen name='(tabs)' options={{ headerShown: false }} />
			<Stack.Screen name='payment/[id]' options={{ title: 'Платёж' }} />
			<Stack.Screen name='login' options={{ title: 'Облако', presentation: 'modal' }} />
			<Stack.Screen name='receipt-photo' options={{ title: 'Фото чека', presentation: 'fullScreenModal' }} />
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
