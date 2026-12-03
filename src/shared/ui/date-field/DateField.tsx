import { Platform, Pressable } from 'react-native';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import IconCalendar from '@tabler/icons-react-native/IconCalendar';

import { formatDayMonthYear, useTranslation } from '@/shared/i18n';

import { AppText } from '../app-text';
import { Icon } from '../icons';
import { LabeledField } from '../labeled-field';
import { createStyles, useTheme } from '../theme';

interface IDateFieldProps {
	label: string;
	value: Date;
	onChange: (value: Date) => void;
}

/** Поле выбора даты через системный календарь; в вебе его нет, и поле только показывает дату. */
export function DateField({ label, value, onChange }: IDateFieldProps) {
	const theme = useTheme();
	const styles = useStyles();
	const { t } = useTranslation();
	const text = formatDayMonthYear(value);

	function openAndroidPicker() {
		DateTimePickerAndroid.open({
			value,
			mode: 'date',
			onValueChange: (_event, date) => onChange(date),
			positiveButton: { label: t('common.done'), textColor: theme.colors.focus },
			negativeButton: { label: t('common.cancel'), textColor: theme.colors.focus },
		});
	}

	return (
		<LabeledField label={label}>
			<Pressable
				accessibilityRole='button'
				accessibilityLabel={`${label}, ${text}`}
				disabled={Platform.OS !== 'android'}
				onPress={openAndroidPicker}
				style={styles.field}
			>
				{Platform.OS === 'ios' ? (
					<DateTimePicker
						value={value}
						mode='date'
						display='compact'
						themeVariant={theme.scheme}
						onValueChange={(_event, date) => onChange(date)}
					/>
				) : (
					<AppText>{text}</AppText>
				)}
				<Icon icon={IconCalendar} color={theme.colors.ink3} />
			</Pressable>
		</LabeledField>
	);
}

const useStyles = createStyles((t) => ({
	field: {
		height: t.size.field,
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
		paddingHorizontal: t.space.md,
		borderRadius: t.radius.field,
		backgroundColor: t.colors.inset,
	},
}));
