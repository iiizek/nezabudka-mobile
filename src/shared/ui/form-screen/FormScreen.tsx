import type { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { createStyles, useTheme } from '../theme';

interface IFormScreenProps {
	children: ReactNode;
	/** Закреплён внизу и поднимается вместе с клавиатурой. */
	footer?: ReactNode;
}

/** Прокручиваемый экран с полями: клавиатура и нижняя кромка телефона ничего не закрывают. */
export function FormScreen({ children, footer }: IFormScreenProps) {
	const theme = useTheme();
	const styles = useStyles();
	const insets = useSafeAreaInsets();

	return (
		<KeyboardAvoidingView
			behavior='padding'
			// Отступ от нижней кромки при открытой клавиатуре не нужен, поэтому она его перекрывает.
			keyboardVerticalOffset={-insets.bottom}
			style={styles.root}
		>
			<ScrollView keyboardShouldPersistTaps='handled' contentContainerStyle={styles.content}>
				{children}
			</ScrollView>
			<View style={[styles.footer, { paddingBottom: insets.bottom + theme.space.xs }]}>{footer}</View>
		</KeyboardAvoidingView>
	);
}

const useStyles = createStyles((t) => ({
	root: {
		flex: 1,
		backgroundColor: t.colors.canvas,
	},
	content: {
		gap: t.space.xs,
		padding: t.space.xs,
	},
	footer: {
		padding: t.space.xs,
	},
}));
