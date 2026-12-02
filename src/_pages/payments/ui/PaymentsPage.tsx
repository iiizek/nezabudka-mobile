import IconPlus from '@tabler/icons-react-native/IconPlus';
import { Link, router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, RefreshControl, ScrollView, SectionList, View } from 'react-native';

import {
	getMonthTotals,
	getOverdueTotals,
	parseDay,
	PaymentCard,
	usePaymentStore,
	type Payment,
} from '@/entities/payment';
import { useCalendarSyncStore } from '@/features/calendar-sync';
import { useTranslation } from '@/shared/i18n';
import { AppText } from '@/shared/ui/app-text';
import { IconButton } from '@/shared/ui/icon-button';
import { ScreenHeader } from '@/shared/ui/screen-header';
import { createStyles } from '@/shared/ui/theme';

import {
	countByFilter,
	filterPayments,
	formatPaidMessage,
	groupPaymentsByMonth,
	type PaymentFilter,
} from '../lib/payments.utils';
import { MonthSummary } from './MonthSummary';
import { PaymentCardAppear } from './PaymentCardAppear';
import { PaymentsEmpty } from './PaymentsEmpty';
import { PaymentsFilter } from './PaymentsFilter';
import { PaymentsSectionHeader } from './PaymentsSectionHeader';
import { PaymentSwipeRow } from './PaymentSwipeRow';
import { PaymentUndoSnack } from './PaymentUndoSnack';

const SNACK_TIMEOUT_MS = 6000;
const REFRESH_DURATION_MS = 500;
const INTRO_WINDOW_MS = 1000;

interface IUndoSnack {
	entryId: string;
	paymentId: string;
	message: string;
}

/** Экран «Платежи»: итог месяца, фильтр и платежи по месяцам. */
export function PaymentsPage() {
	// Заголовки секций и суммы берутся из глобального языка, поэтому результат нельзя кэшировать по пропсам.
	'use no memo';
	const styles = useStyles();
	const { t } = useTranslation();
	const payments = usePaymentStore((state) => state.payments);
	const [filter, setFilter] = useState<PaymentFilter>('all');
	const [snack, setSnack] = useState<IUndoSnack | null>(null);
	const [refreshing, setRefreshing] = useState(false);
	const [intro, setIntro] = useState(true);
	const refreshTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
	const today = new Date();
	const totals = getMonthTotals(payments, today);
	const overdue = getOverdueTotals(payments, today);
	const counts = countByFilter(payments, today);
	const sections = groupPaymentsByMonth(filterPayments(payments, filter, today), today);

	useEffect(() => {
		const timer = setTimeout(() => setIntro(false), INTRO_WINDOW_MS);
		return () => clearTimeout(timer);
	}, []);

	useEffect(() => {
		if (!snack) return;
		const timer = setTimeout(() => setSnack(null), SNACK_TIMEOUT_MS);
		return () => clearTimeout(timer);
	}, [snack]);

	useFocusEffect(useCallback(() => () => setSnack(null), []));

	useEffect(() => () => clearTimeout(refreshTimer.current), []);

	const handlePay = (payment: Payment) => {
		const { markPaid } = usePaymentStore.getState();
		const entryId = markPaid(payment.id, new Date());
		if (!entryId) return;

		const nextDue = usePaymentStore.getState().payments.find((item) => item.id === payment.id)?.due ?? payment.due;
		setSnack({ entryId, paymentId: payment.id, message: formatPaidMessage(payment.name, payment.repeat, nextDue) });
	};

	const handleUndo = () => {
		if (!snack) return;
		usePaymentStore.getState().undoPaid(snack.entryId);
		setSnack(null);
	};

	const handleRequestDelete = (payment: Payment, close: () => void) => {
		Alert.alert(
			t('payments.deleteTitle', { name: payment.name }),
			t(
				useCalendarSyncStore.getState().events[payment.id]
					? 'payments.deleteMessageWithEvent'
					: 'payments.deleteMessage'
			),
			[
				{ text: t('common.cancel'), style: 'cancel', onPress: close },
				{
					text: t('common.delete'),
					style: 'destructive',
					onPress: () => {
						usePaymentStore.getState().deletePayment(payment.id);
						setSnack((current) => (current?.paymentId === payment.id ? null : current));
					},
				},
			],
			{ cancelable: true, onDismiss: close }
		);
	};

	const handleRefresh = () => {
		if (refreshing) return;
		setRefreshing(true);
		refreshTimer.current = setTimeout(() => setRefreshing(false), REFRESH_DURATION_MS);
	};

	const undoSnack = snack ? <PaymentUndoSnack message={snack.message} onUndo={handleUndo} /> : null;

	const header = (
		<ScreenHeader
			title={t('payments.title')}
			actions={
				<Link href={{ pathname: '/payment/[id]', params: { id: 'new' } }} asChild>
					<IconButton icon={IconPlus} variant='primary' accessibilityLabel={t('payments.newPayment')} />
				</Link>
			}
		/>
	);

	if (payments.length === 0) {
		return (
			<View style={styles.root}>
				{header}
				<ScrollView contentContainerStyle={styles.empty}>
					<MonthSummary totals={totals} overdue={overdue} />
					<PaymentsEmpty />
				</ScrollView>
				{undoSnack}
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
				refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
				ItemSeparatorComponent={Separator}
				ListHeaderComponent={
					<View style={styles.listHeader}>
						<MonthSummary totals={totals} overdue={overdue} />
						<PaymentsFilter value={filter} onChange={setFilter} counts={counts} />
					</View>
				}
				ListEmptyComponent={
					<AppText color='ink2' style={styles.noMatches}>
						{t('payments.noMatches')}
					</AppText>
				}
				renderSectionHeader={({ section }) => <PaymentsSectionHeader title={section.title} sum={section.sum} />}
				renderItem={({ item, index }) => (
					<PaymentCardAppear index={index} active={intro}>
						<PaymentSwipeRow
							onPay={() => handlePay(item)}
							onRequestDelete={(close) => handleRequestDelete(item, close)}
						>
							<PaymentCard
								name={item.name}
								amount={item.amount}
								currency={item.currency}
								due={parseDay(item.due)}
								onPress={() => router.push({ pathname: '/payment/[id]', params: { id: item.id } })}
							/>
						</PaymentSwipeRow>
					</PaymentCardAppear>
				)}
			/>
			{undoSnack}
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
