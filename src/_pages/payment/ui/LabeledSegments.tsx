import type { ReactNode } from 'react';
import { View } from 'react-native';

import { AppText } from '@/shared/ui/app-text';
import { createStyles } from '@/shared/ui/theme';

interface ILabeledSegmentsProps {
	label: string;
	children: ReactNode;
}

/** Подпись над сегментным переключателем в форме. */
export function LabeledSegments({ label, children }: ILabeledSegmentsProps) {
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
