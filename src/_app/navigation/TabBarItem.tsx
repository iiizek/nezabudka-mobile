import type { ReactNode } from 'react';
import { Pressable } from 'react-native';

import { AppText } from '@/shared/ui/app-text';
import { createStyles, useTheme } from '@/shared/ui/theme';

interface ITabBarItemProps {
	label: string;
	focused: boolean;
	renderIcon?: (props: { focused: boolean; color: string; size: number }) => ReactNode;
	onPress: () => void;
}

export function TabBarItem({ label, focused, renderIcon, onPress }: ITabBarItemProps) {
	const theme = useTheme();
	const styles = useStyles();
	const color = focused ? theme.colors.onNavActive : theme.colors.ink2;

	return (
		<Pressable
			role='tab'
			aria-label={label}
			aria-selected={focused}
			onPress={onPress}
			style={({ pressed }) => [styles.item, focused && styles.focused, pressed && !focused && styles.pressed]}
		>
			{renderIcon?.({ focused, color, size: theme.size.icon })}
			<AppText variant='tabLabel' style={{ color }}>
				{label}
			</AppText>
		</Pressable>
	);
}

const useStyles = createStyles((t) => ({
	item: {
		flex: 1,
		minHeight: t.size.tab,
		justifyContent: 'center',
		alignItems: 'center',
		gap: 4,
		borderRadius: t.radius.button,
	},
	focused: {
		backgroundColor: t.colors.navActive,
	},
	pressed: {
		backgroundColor: t.colors.hover,
	},
}));
