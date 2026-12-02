import { Pressable } from 'react-native';

import { AppText } from '@/shared/ui/app-text';
import { Icon, type IconComponent } from '@/shared/ui/icons';
import { createStyles, useTheme } from '@/shared/ui/theme';

interface IDataRowProps {
	icon: IconComponent;
	label: string;
	hint: string;
	disabled?: boolean;
	onPress: () => void;
}

/** Строка острова «Данные на телефоне»: иконка, название и подсказка о формате. */
export function DataRow({ icon, label, hint, disabled, onPress }: IDataRowProps) {
	const theme = useTheme();
	const styles = useStyles();

	return (
		<Pressable
			accessibilityRole='button'
			accessibilityLabel={`${label}, ${hint}`}
			accessibilityState={{ disabled: !!disabled }}
			disabled={disabled}
			onPress={onPress}
			style={({ pressed }) => [styles.row, pressed && styles.pressed, disabled && styles.disabled]}
		>
			<Icon icon={icon} color={theme.colors.ink2} />
			<AppText style={styles.label}>{label}</AppText>
			<AppText variant='caption' color='ink3'>
				{hint}
			</AppText>
		</Pressable>
	);
}

const useStyles = createStyles((t) => ({
	row: {
		minHeight: t.size.touch + t.space.sm,
		flexDirection: 'row',
		alignItems: 'center',
		gap: t.space.md,
		paddingHorizontal: t.space.sm,
		borderTopWidth: 1,
		borderTopColor: t.colors.line,
	},
	label: {
		flex: 1,
	},
	pressed: {
		backgroundColor: t.colors.hover,
	},
	disabled: {
		opacity: t.opacity.pressed,
	},
}));
