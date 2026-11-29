import { Tabs } from 'expo-router/js-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function TabsLayout() {
	const insets = useSafeAreaInsets();

	return (
		<Tabs
			screenOptions={{ headerShown: false, sceneStyle: { paddingTop: insets.top, backgroundColor: '#f4f4f4' } }}
		>
			<Tabs.Screen name='index' options={{ title: 'Платежи' }} />
			<Tabs.Screen name='totals' options={{ title: 'Итоги' }} />
			<Tabs.Screen name='settings' options={{ title: 'Настройки' }} />
		</Tabs>
	);
}
