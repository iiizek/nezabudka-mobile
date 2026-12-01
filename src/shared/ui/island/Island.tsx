import { View, type ViewProps } from 'react-native';

import { createStyles } from '../theme';

/** Остров Islands: светлая поверхность со скруглением на холсте экрана. */
export function Island({ style, ...props }: ViewProps) {
	const styles = useStyles();

	return <View style={[styles.island, style]} {...props} />;
}

const useStyles = createStyles((t) => ({
	island: {
		gap: t.space.md,
		padding: t.space.lg,
		borderRadius: t.radius.island,
		backgroundColor: t.colors.island,
	},
}));
