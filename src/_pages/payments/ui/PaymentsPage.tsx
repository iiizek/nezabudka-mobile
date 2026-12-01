import IconPlus from '@tabler/icons-react-native/IconPlus';
import { Link, router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, SectionList, View } from 'react-native';

import { getMonthTotals, parseDay, PaymentCard, usePaymentStore } from '@/entities/payment';

import { AppText } from '@/shared/ui/app-text';
import { IconButton } from '@/shared/ui/icon-button';
import { ScreenHeader } from '@/shared/ui/screen-header';
import { createStyles } from '@/shared/ui/theme';

import { countByFilter, filterPayments, groupPaymentsByMonth, type PaymentFilter } from '../lib/payments.utils';
import { MonthSummary } from './MonthSummary';
import { PaymentsEmpty } from './PaymentsEmpty';
import { PaymentsFilter } from './PaymentsFilter';
import { PaymentsSectionHeader } from './PaymentsSectionHeader';

/** Экран «Платежи»: итог месяца, фильтр и платежи по месяцам. */
export function PaymentsPage() {
	const styles = useStyles();
	const payments = usePaymentStore((state) => state.payments);
	const [filter, setFilter] = useState<PaymentFilter>('all');
	const today = new Date();
	const totals = getMonthTotals(payments, today);
	const counts = countByFilter(payments, today);
	const sections = groupPaymentsByMonth(filterPayments(payments, filter, today), today);

	const header = (
		<ScreenHeader
			title='Платежи'
			actions={
				<Link href={{ pathname: '/payment/[id]', params: { id: 'new' } }} asChild>
					<IconButton icon={IconPlus} variant='primary' accessibilityLabel='Новый платёж' />
				</Link>
			}
		/>
	);

	if (payments.length === 0) {
		return (
			<View style={styles.root}>
				{header}
				<ScrollView contentContainerStyle={styles.empty}>
					<MonthSummary totals={totals} />
					<PaymentsEmpty />
				</ScrollView>
			</View>
		);
	}

	return (
		<View style={styles.root}>
			{header}
			<SectionList
				sections={sections}
				keyExtractor={(payment) => payment.id}
				stickySectionHeadersEnabled={false}
				ItemSeparatorComponent={Separator}
				ListHeaderComponent={
					<View style={styles.listHeader}>
						<MonthSummary totals={totals} />
						<PaymentsFilter value={filter} onChange={setFilter} counts={counts} />
					</View>
				}
				ListEmptyComponent={
					<AppText color='ink2' style={styles.noMatches}>
						В этом фильтре платежей нет
					</AppText>
				}
				renderSectionHeader={({ section }) => <PaymentsSectionHeader title={section.title} sum={section.sum} />}
				renderItem={({ item }) => (
					<PaymentCard
						name={item.name}
						amount={item.amount}
						currency={item.currency}
						due={parseDay(item.due)}
						onPress={() => router.push({ pathname: '/payment/[id]', params: { id: item.id } })}
					/>
				)}
			/>
		</View>
	);
}

function Separator() {
	const styles = useStyles();

	return <View style={styles.separator} />;
}

const useStyles = createStyles((t) => ({
	root: {
		flex: 1,
		padding: t.space.xs,
		backgroundColor: t.colors.canvas,
	},
	empty: {
		gap: t.space.xs,
	},
	listHeader: {
		gap: t.space.xs,
	},
	separator: {
		height: t.space.xs,
	},
	noMatches: {
		padding: t.space.lg,
		textAlign: 'center',
	},
}));
