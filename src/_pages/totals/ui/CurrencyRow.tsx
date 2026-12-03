import { StyleSheet, View } from 'react-native';

import { useTranslation } from '@/shared/i18n';
import { AppText } from '@/shared/ui/app-text';
import { createStyles } from '@/shared/ui/theme';

import { formatConversion, formatCurrencyAmount, type ICurrencyRow } from '../lib/totals.utils';

interface ICurrencyRowProps {
	row: ICurrencyRow;
}

/** Строка валюты в итоге месяца: код, сумма и пересчёт в рубли. */
export function CurrencyRow({ row }: ICurrencyRowProps) {
	// Текст берётся из глобального языка, поэтому результат нельзя кэшировать по пропсам.
	'use no memo';

	const styles = useStyles();
	useTranslation();
	const amount = formatCurrencyAmount(row.amount, row.currency, row.hasPayments);

	return (
		<View style={styles.row}>
			<AppText variant='label' style={styles.code}>
				{row.currency}
			</AppText>
			<AppText variant='cardTitle' color={row.hasPayments ? 'ink' : 'ink4'} style={styles.amount}>
				{amount}
			</AppText>
			<AppText variant='caption' color='ink3' style={styles.conversion}>
				{formatConversion(row)}
			</AppText>
		</View>
	);
}

const useStyles = createStyles((t) => ({
	row: {
		minHeight: t.size.field,
		flexDirection: 'row',
		alignItems: 'center',
		gap: t.space.sm,
		borderTopWidth: StyleSheet.hairlineWidth,
		borderTopColor: t.colors.line,
	},
	code: {
		width: t.size.touch,
	},
	amount: {
		flex: 1,
	},
	conversion: {
		textAlign: 'right',
	},
}));
