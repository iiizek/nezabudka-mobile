import { Pressable, View } from 'react-native';

import { AppText } from '../app-text';
import { createStyles } from '../theme';

export interface ISegmentOption<T extends string | number> {
	value: T;
	label: string;
	/** Полная подпись для диктора, если видимая сокращена: «Рубли» для «₽». */
	accessibilityLabel?: string;
}

interface ISegmentedControlProps<T extends string | number> {
	/** Название группы для экранного диктора. */
	label: string;
	options: ISegmentOption<T>[];
	value: T;
	onChange: (value: T) => void;
	/** Ширина по содержимому вместо растяжения на всю строку; для переключателя рядом с полем. */
	compact?: boolean;
}

/** Сегментный переключатель: ровно один вариант выбран, повторное нажатие выбор не снимает. */
export function SegmentedControl<T extends string | number>({
	label,
	options,
	value,
	onChange,
	compact = false,
}: ISegmentedControlProps<T>) {
	const styles = useStyles();

	return (
		<View role='radiogroup' accessibilityLabel={label} style={[styles.track, compact && styles.compact]}>
			{options.map((option) => {
				const selected = option.value === value;

				return (
					<Pressable
						key={option.value}
						role='radio'
						accessibilityLabel={option.accessibilityLabel ?? option.label}
						accessibilityState={{ checked: selected }}
						onPress={() => onChange(option.value)}
						style={[styles.option, compact && styles.compactOption, selected && styles.active]}
					>
						<AppText variant='label' color={selected ? 'ink' : 'ink3'} numberOfLines={1}>
							{option.label}
						</AppText>
					</Pressable>
				);
			})}
		</View>
	);
}

const useStyles = createStyles((t) => ({
	track: {
		flexDirection: 'row',
		gap: 2,
		padding: 3,
		borderRadius: t.radius.button,
		backgroundColor: t.colors.segTrack,
	},
	compact: {
		alignSelf: 'flex-start',
	},
	option: {
		flex: 1,
		minHeight: t.size.touch,
		justifyContent: 'center',
		alignItems: 'center',
		paddingHorizontal: t.space.xs,
		borderRadius: t.radius.field,
	},
	compactOption: {
		flex: 0,
		minWidth: t.size.touch,
	},
	active: {
		backgroundColor: t.colors.segActive,
	},
}));
