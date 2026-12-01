import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import IconCalendar from '@tabler/icons-react-native/IconCalendar';
import { Platform, Pressable, View } from 'react-native';

import { AppText } from '../app-text';
import { Icon } from '../icons';
import { createStyles, useTheme } from '../theme';

interface IDateFieldProps {
	label: string;
	value: Date;
	onChange: (value: Date) => void;
}

const dateFormat = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });

/** Поле выбора даты: на Android открывает системный диалог, на iOS показывает системный компактный выбор, на вебе только значение. */
export function DateField({ label, value, onChange }: IDateFieldProps) {
	const theme = useTheme();
	const styles = useStyles();
	const text = dateFormat.format(value);

	function openAndroidPicker() {
		DateTimePickerAndroid.open({
			value,
			mode: 'date',
			onValueChange: (_event, date) => onChange(date),
		});
	}

	return (
		<View style={styles.root}>
			<AppText variant='label' color='ink2'>
				{label}
			</AppText>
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
		</View>
	);
}

const useStyles = createStyles((t) => ({
	root: {
		gap: t.space.xs,
	},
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
