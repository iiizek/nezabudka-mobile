import { useEffect, useState } from 'react';
import { ScrollView, SectionList, View } from 'react-native';
import IconPlus from '@tabler/icons-react-native/IconPlus';
import { Link, router } from 'expo-router';

import { getMonthTotals, getOverdueTotals, PaymentCard, usePaymentStore } from '@/entities/payment';
import { useTranslation } from '@/shared/i18n';
import { AppText } from '@/shared/ui/app-text';
import { IconButton } from '@/shared/ui/icon-button';
import { ScreenHeader } from '@/shared/ui/screen-header';
import { createStyles } from '@/shared/ui/theme';

import { usePaymentActions } from '../lib/hooks/usePaymentActions.hook';
import { usePullToRefresh } from '../lib/hooks/usePullToRefresh.hook';
import { useToday } from '../lib/hooks/useToday.hook';
import { countByFilter, filterPayments, groupPaymentsByMonth, type PaymentFilter } from '../lib/payments.utils';
import { MonthSummary } from './MonthSummary';
import { PaymentCardAppear } from './PaymentCardAppear';
import { PaymentsEmpty } from './PaymentsEmpty';
import { PaymentsFilter } from './PaymentsFilter';
import { PaymentsSectionHeader } from './PaymentsSectionHeader';
import { PaymentsSeparator } from './PaymentsSeparator';
import { PaymentSwipeRow } from './PaymentSwipeRow';
import { PaymentUndoSnack } from './PaymentUndoSnack';

const INTRO_MS = 1000;

export function PaymentsPage() {
	const styles = useStyles();
	const { t } = useTranslation();
	const payments = usePaymentStore((s) => s.payments);
	const { today, refresh } = useToday();
	const pullToRefresh = usePullToRefresh(refresh);
	const { snack, pay, undo, requestDelete } = usePaymentActions();
	const [filter, setFilter] = useState<PaymentFilter>('all');
	const [intro, setIntro] = useState(true);

	useEffect(() => {
		// Карточки проявляются только при запуске, а не при каждой прокрутке и смене фильтра.
		const timer = setTimeout(() => setIntro(false), INTRO_MS);

		return () => clearTimeout(timer);
	}, []);

	const summary = (
		<MonthSummary totals={getMonthTotals(payments, today)} overdue={getOverdueTotals(payments, today)} />
	);

	return (
		<View style={styles.root}>
			<ScreenHeader
				title={t('payments.title')}
				actions={
					<Link href={{ pathname: '/payment/[id]', params: { id: 'new' } }} asChild>
						<IconButton icon={IconPlus} variant='primary' accessibilityLabel={t('payments.newPayment')} />
					</Link>
				}
			/>
			{payments.length === 0 ? (
				<ScrollView contentContainerStyle={styles.content}>
					{summary}
					<PaymentsEmpty />
				</ScrollView>
			) : (
				<SectionList
					{...pullToRefresh}
					sections={groupPaymentsByMonth(filterPayments(payments, filter, today), today)}
					keyExtractor={(payment) => payment.id}
					stickySectionHeadersEnabled={false}
					ItemSeparatorComponent={PaymentsSeparator}
					ListHeaderComponent={
						<View style={styles.content}>
							{summary}
							<PaymentsFilter
								value={filter}
								onChange={setFilter}
								counts={countByFilter(payments, today)}
							/>
						</View>
					}
					ListEmptyComponent={
						<AppText color='ink2' style={styles.noMatches}>
							{t('payments.noMatches')}
						</AppText>
					}
					renderSectionHeader={({ section }) => (
						<PaymentsSectionHeader title={section.title} sum={section.sum} />
					)}
					renderItem={({ item, index }) => (
						<PaymentCardAppear index={index} active={intro}>
							<PaymentSwipeRow
								onPay={() => pay(item)}
								onRequestDelete={(close) => requestDelete(item, close)}
							>
								<PaymentCard
									payment={item}
									today={today}
									onPress={() => router.push({ pathname: '/payment/[id]', params: { id: item.id } })}
								/>
							</PaymentSwipeRow>
						</PaymentCardAppear>
					)}
				/>
			)}
			{snack && <PaymentUndoSnack message={snack.message} onUndo={undo} />}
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
	noMatches: {
		padding: t.space.lg,
		textAlign: 'center',
	},
}));
