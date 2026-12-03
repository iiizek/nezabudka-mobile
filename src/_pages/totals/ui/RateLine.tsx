import { StyleSheet, View } from 'react-native';

import type { ICbrRate } from '@/shared/api/rates.api';
import { useTranslation } from '@/shared/i18n';
import { AppText } from '@/shared/ui/app-text';
import { createStyles } from '@/shared/ui/theme';

import { formatRate } from '../lib/totals.utils';

interface IRateLineProps {
	code: string;
	rate: ICbrRate;
	note: string;
}

/** Строка курса: код валюты, курс в рублях и пояснение справа. */
export function RateLine({ code, rate, note }: IRateLineProps) {
	// Текст берётся из глобального языка, поэтому результат нельзя кэшировать по пропсам.
	'use no memo';

	const styles = useStyles();
	useTranslation();

	return (
		<View style={styles.row}>
			<AppText variant='label' style={styles.code}>
				{code}
			</AppText>
			<AppText variant='cardTitle' style={styles.value}>
				{formatRate(rate.value)}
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
