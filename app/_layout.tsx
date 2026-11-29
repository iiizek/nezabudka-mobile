import { Stack } from 'expo-router';

export default function RootLayout() {
	return (
		<Stack>
			<Stack.Screen name='(tabs)' options={{ headerShown: false }} />
			<Stack.Screen name='payment/[id]' options={{ title: 'Платёж', headerBackTitle: 'Назад' }} />
			<Stack.Screen name='login' options={{ title: 'Облако', presentation: 'modal' }} />
			<Stack.Screen name='receipt-photo' options={{ title: 'Фото чека', presentation: 'fullScreenModal' }} />
		</Stack>
	);
}
