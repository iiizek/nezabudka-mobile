import { useSafeAreaInsets } from 'react-native-safe-area-context';
import IconAdjustmentsHorizontal from '@tabler/icons-react-native/IconAdjustmentsHorizontal';
import IconChartBar from '@tabler/icons-react-native/IconChartBar';
import IconReceipt from '@tabler/icons-react-native/IconReceipt';
import { Tabs } from 'expo-router/js-tabs';

import { TabBar } from '@/_app';
import { useTranslation } from '@/shared/i18n';
import { Icon } from '@/shared/ui/icons';

export default function TabsLayout() {
	const insets = useSafeAreaInsets();
	const { t } = useTranslation();

	return (
		<Tabs
			tabBar={(props) => <TabBar {...props} />}
			screenOptions={{ headerShown: false, sceneStyle: { paddingTop: insets.top } }}
		>
			<Tabs.Screen
				name='index'
				options={{
					title: t('tabs.payments'),
					tabBarIcon: ({ color }) => <Icon icon={IconReceipt} color={color} />,
				}}
			/>
			<Tabs.Screen
				name='totals'
				options={{
					title: t('tabs.totals'),
					tabBarIcon: ({ color }) => <Icon icon={IconChartBar} color={color} />,
				}}
			/>
			<Tabs.Screen
				name='settings'
				options={{
					title: t('tabs.settings'),
					tabBarIcon: ({ color }) => <Icon icon={IconAdjustmentsHorizontal} color={color} />,
				}}
			/>
		</Tabs>
	);
}
