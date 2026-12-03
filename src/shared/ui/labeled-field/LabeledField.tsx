import type { ReactNode } from 'react';
import { View } from 'react-native';

import { AppText } from '../app-text';
import { createStyles } from '../theme';

interface ILabeledFieldProps {
	label: string;
	children: ReactNode;
}

/** Подпись над полем, переключателем или блоком формы. */
export function LabeledField({ label, children }: ILabeledFieldProps) {
	const styles = useStyles();

	return (
		<View style={styles.root}>
			<AppText variant='label' color='ink2'>
				{label}
			</AppText>
			{children}
		</View>
	);
}

const useStyles = createStyles((t) => ({
	root: {
		gap: t.space.xs,
	},
}));
