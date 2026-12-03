import { Stack } from 'expo-router';

import { useTranslation } from '@/shared/i18n';

import { StackHeader } from './StackHeader';

export function RootStack() {
	const { t } = useTranslation();

	return (
		<Stack screenOptions={{ header: (props) => <StackHeader {...props} /> }}>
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
