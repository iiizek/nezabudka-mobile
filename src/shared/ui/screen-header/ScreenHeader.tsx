import type { ReactNode } from 'react';
import { View } from 'react-native';

import { AppText } from '../app-text';
import { createStyles } from '../theme';

interface IScreenHeaderProps {
	title: string;
	/** Кнопки справа от заголовка. */
	actions?: ReactNode;
}

/** Шапка экрана-вкладки на холсте: заголовок прописными и кнопки справа. */
export function ScreenHeader({ title, actions }: IScreenHeaderProps) {
	const styles = useStyles();

	return (
		<View style={styles.header}>
			<AppText variant='screenTitle' accessibilityRole='header' style={styles.title}>
				{title}
			</AppText>
			{actions}
		</View>
	);
}

const useStyles = createStyles((t) => ({
	header: {
		minHeight: t.size.header,
		flexDirection: 'row',
		alignItems: 'center',
		gap: t.space.sm,
		paddingLeft: t.space.md,
		paddingRight: t.space.xs,
	},
	title: {
		flex: 1,
	},
}));
