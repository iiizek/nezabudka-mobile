import { View } from 'react-native';

import { createStyles } from '@/shared/ui/theme';

export function PaymentsSeparator() {
	const styles = useStyles();

	return <View style={styles.root} />;
}

const useStyles = createStyles((t) => ({
	root: {
		height: t.space.xs,
	},
}));
