import { StyleSheet, View } from 'react-native';

import { formatMoney } from '@/shared/i18n';
import { AppText } from '@/shared/ui/app-text';
import { createStyles } from '@/shared/ui/theme';

interface IRateLineProps {
	code: string;
	value: number;
	note: string;
}

export function RateLine({ code, value, note }: IRateLineProps) {
	const styles = useStyles();

	return (
		<View style={styles.row}>
			<AppText variant='label' style={styles.code}>
				{code}
			</AppText>
			<AppText variant='cardTitle' style={styles.value}>
				{formatMoney(value, 'RUB')}
			</AppText>
			<AppText variant='caption' color='ink3'>
				{note}
			</AppText>
		</View>
	);
}

const useStyles = createStyles((t) => ({
	row: {
		minHeight: t.size.touch,
		flexDirection: 'row',
		alignItems: 'center',
		gap: t.space.sm,
		borderTopWidth: StyleSheet.hairlineWidth,
		borderTopColor: t.colors.line,
	},
	code: {
		width: t.size.touch,
	},
	value: {
		flex: 1,
	},
}));
