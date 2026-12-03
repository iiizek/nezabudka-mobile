import { View } from 'react-native';
import IconCircleCheck from '@tabler/icons-react-native/IconCircleCheck';

import { countLinkedPayments, useCalendarSyncStore } from '@/features/calendar-sync';
import { usePaymentStore } from '@/entities/payment';
import { isCalendarAvailable } from '@/shared/api/calendar.api';
import { type TFunction, useTranslation } from '@/shared/i18n';
import { AppText } from '@/shared/ui/app-text';
import { Button } from '@/shared/ui/button';
import { Icon } from '@/shared/ui/icons';
import { Island } from '@/shared/ui/island';
import { createStyles, useTheme } from '@/shared/ui/theme';

import { useCalendarSync } from '../lib/hooks/useCalendarSync.hook';
import { CalendarList } from './CalendarList';

function getCaption(t: TFunction, available: boolean, calendarTitle: string | null): string {
	if (!available) return t('calendar.unavailable');

	if (calendarTitle) return t('calendar.selected', { title: calendarTitle });

	return t('calendar.defaultHint');
}

export function CalendarSetting() {
	const theme = useTheme();
	const styles = useStyles();
	const { t } = useTranslation();
	const payments = usePaymentStore((s) => s.payments);
	const events = useCalendarSyncStore((s) => s.events);
	const calendarTitle = useCalendarSyncStore((s) => s.calendarTitle);
	const { operation, list, addAll, removeAll, openList, closeList, selectCalendar } = useCalendarSync();
	const available = isCalendarAvailable();
	const busy = operation !== null;
	const total = payments.length;
	const linked = countLinkedPayments(payments, events);

	return (
		<Island accessibilityLabel={t('calendar.a11y')}>
			<AppText variant='label' color='ink2'>
				{t('calendar.title')}
			</AppText>
			<View style={styles.count}>
				<Icon icon={IconCircleCheck} color={theme.colors.paidInk} size={theme.size.iconSmall} />
				<AppText variant='cardTitle'>{t('calendar.count', { count: total, linked, total })}</AppText>
			</View>
			<AppText variant='caption' color='ink3'>
				{getCaption(t, available, calendarTitle)}
			</AppText>
			{available && (
				<>
					<Button
						label={t('calendar.change')}
						variant='secondary'
						loading={operation === 'calendars'}
						disabled={busy}
						onPress={list ? closeList : openList}
					/>
					{list && (
						<CalendarList
							calendars={list.calendars}
							selectedId={list.selectedId}
							onSelect={selectCalendar}
						/>
					)}
					<View style={styles.actions}>
						<View style={styles.action}>
							<Button
								label={t('calendar.addAll')}
								variant='secondary'
								loading={operation === 'add'}
								disabled={busy}
								onPress={addAll}
							/>
						</View>
						<View style={styles.action}>
							<Button
								label={t('calendar.removeAll')}
								variant='secondary'
								loading={operation === 'remove'}
								disabled={busy}
								onPress={removeAll}
							/>
						</View>
					</View>
				</>
			)}
		</Island>
	);
}

const useStyles = createStyles((t) => ({
	count: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: t.space.sm,
	},
	actions: {
		flexDirection: 'row',
		gap: t.space.xs,
	},
	action: {
		flex: 1,
	},
}));
