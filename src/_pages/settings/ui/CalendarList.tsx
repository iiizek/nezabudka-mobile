import { Pressable, View } from 'react-native';
import IconCheck from '@tabler/icons-react-native/IconCheck';

import type { IWritableCalendar } from '@/shared/api/calendar.api';
import { useTranslation } from '@/shared/i18n';
import { AppText } from '@/shared/ui/app-text';
import { Icon } from '@/shared/ui/icons';
import { createStyles, useTheme } from '@/shared/ui/theme';

interface ICalendarListProps {
	calendars: IWritableCalendar[];
	selectedId: string | null;
	onSelect: (calendar: IWritableCalendar) => void;
}

/** Список календарей телефона, доступных для записи: название, аккаунт и отметка выбранного. */
export function CalendarList({ calendars, selectedId, onSelect }: ICalendarListProps) {
	const theme = useTheme();
	const styles = useStyles();
	const { t } = useTranslation();

	return (
		<View accessibilityRole='radiogroup' accessibilityLabel={t('calendar.listTitle')}>
			{calendars.map((calendar) => {
				const selected = calendar.id === selectedId;

				return (
					<Pressable
						key={calendar.id}
						accessibilityRole='radio'
						accessibilityLabel={t('calendar.option', {
							title: calendar.title,
							account: calendar.accountName,
						})}
						accessibilityState={{ selected }}
						onPress={() => onSelect(calendar)}
						style={({ pressed }) => [styles.row, pressed && styles.pressed]}
					>
						<View style={styles.info}>
							<AppText numberOfLines={1}>{calendar.title}</AppText>
							{calendar.accountName !== '' && (
								<AppText variant='caption' color='ink3' numberOfLines={1}>
									{calendar.accountName}
								</AppText>
							)}
						</View>
						{selected && <Icon icon={IconCheck} color={theme.colors.paidInk} />}
					</Pressable>
				);
			})}
		</View>
	);
}

const useStyles = createStyles((t) => ({
	row: {
		minHeight: t.size.touch + t.space.sm,
		flexDirection: 'row',
		alignItems: 'center',
		gap: t.space.md,
		paddingHorizontal: t.space.sm,
		borderTopWidth: 1,
		borderTopColor: t.colors.line,
	},
	info: {
		flex: 1,
	},
	pressed: {
		backgroundColor: t.colors.hover,
	},
}));
