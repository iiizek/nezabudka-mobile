import IconAdjustmentsHorizontal from '@tabler/icons-react-native/IconAdjustmentsHorizontal';
import IconChartBar from '@tabler/icons-react-native/IconChartBar';
import IconReceipt from '@tabler/icons-react-native/IconReceipt';
import { Tabs } from 'expo-router/js-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TabBar } from '@/_app';
import { Icon } from '@/shared/ui/icons';

export default function TabsLayout() {
	const insets = useSafeAreaInsets();

	return (
		<Tabs
			tabBar={(props) => <TabBar {...props} />}
			screenOptions={{ headerShown: false, sceneStyle: { paddingTop: insets.top } }}
		>
			<Tabs.Screen
				name='index'
				options={{ title: 'Платежи', tabBarIcon: ({ color }) => <Icon icon={IconReceipt} color={color} /> }}
			/>
			<Tabs.Screen
				name='totals'
				options={{ title: 'Итоги', tabBarIcon: ({ color }) => <Icon icon={IconChartBar} color={color} /> }}
			/>
			<Tabs.Screen
				name='settings'
				options={{
					title: 'Настройки',
					tabBarIcon: ({ color }) => <Icon icon={IconAdjustmentsHorizontal} color={color} />,
				}}
			/>
		</Tabs>
	);
}
