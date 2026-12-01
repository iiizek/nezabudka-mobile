import IconPlus from '@tabler/icons-react-native/IconPlus';
import { Link, router } from 'expo-router';
import { ScrollView, View } from 'react-native';

import { getMonthTotals, parseDay, PaymentCard, sortPaymentsByDue, usePaymentStore } from '@/entities/payment';

import { IconButton } from '@/shared/ui/icon-button';
import { ScreenHeader } from '@/shared/ui/screen-header';
import { createStyles } from '@/shared/ui/theme';

import { MonthSummary } from './MonthSummary';

/** Экран «Платежи»: итог месяца и платежи по возрастанию срока. */
export function PaymentsPage() {
	const styles = useStyles();
	const payments = usePaymentStore((state) => state.payments);
	const totals = getMonthTotals(payments, new Date());

	return (
		<View style={styles.root}>
			<ScreenHeader
				title='Платежи'
				actions={
					<Link href={{ pathname: '/payment/[id]', params: { id: 'new' } }} asChild>
						<IconButton icon={IconPlus} variant='primary' accessibilityLabel='Новый платёж' />
					</Link>
				}
			/>
			<ScrollView contentContainerStyle={styles.content}>
				<MonthSummary totals={totals} />
				{/* Простой список, его заменят секции по месяцам на шаге 5 */}
				{sortPaymentsByDue(payments).map((payment) => (
					<PaymentCard
						key={payment.id}
						name={payment.name}
						amount={payment.amount}
						currency={payment.currency}
						due={parseDay(payment.due)}
						onPress={() => router.push({ pathname: '/payment/[id]', params: { id: payment.id } })}
					/>
				))}
			</ScrollView>
		</View>
	);
}

const useStyles = createStyles((t) => ({
	root: {
		flex: 1,
		padding: t.space.xs,
		backgroundColor: t.colors.canvas,
	},
	content: {
		gap: t.space.xs,
	},
}));
