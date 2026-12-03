import { View } from 'react-native';

import { createStyles } from '@/shared/ui/theme';

/** Промежуток между карточками внутри секции списка. */
export function PaymentsSeparator() {
	const styles = useStyles();

	return <View style={styles.root} />;
}

const useStyles = createStyles((t) => ({
	root: {
		height: t.space.xs,
	},
}));
