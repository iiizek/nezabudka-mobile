import { View } from 'react-native';
import type { BottomTabBarProps } from 'expo-router/js-tabs';

import { createStyles, useTheme } from '@/shared/ui/theme';

import { TabBarItem } from './TabBarItem';

/** Нижняя панель разделов по макету: иконка и подпись, текущий раздел на тёмной плашке. */
export function TabBar({ state, descriptors, emitter, navigateToTab, insets }: BottomTabBarProps) {
	const theme = useTheme();
	const styles = useStyles();

	return (
		<View role='tablist' style={[styles.bar, { paddingBottom: insets.bottom + theme.space.xs }]}>
			{state.routes.map((route, index) => {
				const { options } = descriptors[route.key];
				const focused = index === state.index;

				const handlePress = () => {
					const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });

					if (!focused && !event.defaultPrevented) {
						navigateToTab(route.key);
					}
				};

				return (
					<TabBarItem
						key={route.key}
						label={options.title ?? route.name}
						focused={focused}
						renderIcon={options.tabBarIcon}
						onPress={handlePress}
					/>
				);
			})}
		</View>
	);
}

const useStyles = createStyles((t) => ({
	bar: {
		flexDirection: 'row',
		gap: t.space.xs,
		paddingTop: t.space.xs,
		paddingHorizontal: t.space.xs,
		backgroundColor: t.colors.canvas,
	},
}));
