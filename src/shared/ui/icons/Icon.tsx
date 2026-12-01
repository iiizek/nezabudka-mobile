import type { ComponentType } from 'react';
import type { ColorValue } from 'react-native';

import { useTheme } from '../theme';

/** Компонент иконки Tabler, например `IconPlus` из `@tabler/icons-react-native/IconPlus`. */
export type IconComponent = ComponentType<{ size?: number; color?: ColorValue; strokeWidth?: number }>;

interface IIconProps {
	icon: IconComponent;
	/** Цвет линии; по умолчанию основной цвет текста схемы. */
	color?: ColorValue;
	size?: number;
}

/** Рисует иконку Tabler с размером, цветом и толщиной линии из темы. Подпись для диктора задаёт кнопка вокруг иконки. */
export function Icon({ icon: TablerIcon, color, size }: IIconProps) {
	const theme = useTheme();

	return (
		<TablerIcon
			size={size ?? theme.size.icon}
			color={color ?? theme.colors.ink}
			strokeWidth={theme.size.iconStroke}
		/>
	);
}
