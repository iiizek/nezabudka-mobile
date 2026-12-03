import type { ReactNode } from 'react';
import { View } from 'react-native';

import { AppText } from '../app-text';
import { createStyles } from '../theme';

interface IScreenHeaderProps {
	title: string;
	backButton?: ReactNode;
	actions?: ReactNode;
}

/** Шапка экрана: кнопка «Назад», если есть куда вернуться, заголовок и кнопки справа. */
export function ScreenHeader({ title, backButton, actions }: IScreenHeaderProps) {
	const styles = useStyles();

	return (
		<View style={styles.header}>
			{backButton}
			<AppText variant='screenTitle' accessibilityRole='header' numberOfLines={1} style={styles.title}>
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
		paddingHorizontal: t.space.xs,
	},
	title: {
		flex: 1,
		paddingLeft: t.space.sm,
	},
}));
