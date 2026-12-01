import IconAlertCircle from '@tabler/icons-react-native/IconAlertCircle';
import { useState, type ComponentProps, type ReactNode } from 'react';
import { TextInput, View, type TextInputProps } from 'react-native';

import { AppText } from '../app-text';
import { Icon } from '../icons';
import { createStyles, useTheme } from '../theme';

interface ITextFieldProps extends Omit<TextInputProps, 'style'> {
	label: string;
	/** Ссылка на ввод; нужна форме, чтобы переводить фокус на поле. */
	ref?: ComponentProps<typeof TextInput>['ref'];
	/** Готовый текст ошибки; пока он задан, поле обведено цветом ошибки. */
	error?: string;
	/** Элемент справа от ввода в одной строке с ним, например переключатель валюты. */
	accessory?: ReactNode;
}

/** Поле ввода с подписью: обводка меняется при фокусе, а при ошибке показывает строку ошибки. */
export function TextField({ label, error, accessory, multiline, onFocus, onBlur, ...props }: ITextFieldProps) {
	const theme = useTheme();
	const styles = useStyles();
	const [focused, setFocused] = useState(false);
	const borderColor = error ? theme.colors.overdueInk : focused ? theme.colors.focus : 'transparent';

	return (
		<View style={styles.root}>
			<AppText variant='label' color='ink2'>
				{label}
			</AppText>
			<View style={styles.row}>
				<TextInput
					accessibilityLabel={label}
					placeholderTextColor={theme.colors.ink4}
					{...props}
					multiline={multiline}
					onFocus={(event) => {
						setFocused(true);
						onFocus?.(event);
					}}
					onBlur={(event) => {
						setFocused(false);
						onBlur?.(event);
					}}
					style={[styles.input, multiline && styles.multiline, { borderColor }]}
				/>
				{accessory}
			</View>
			{error && (
				<View role='alert' style={styles.error}>
					<Icon icon={IconAlertCircle} color={theme.colors.overdueInk} size={16} />
					<AppText variant='caption' color='overdueInk'>
						{error}
					</AppText>
				</View>
			)}
		</View>
	);
}

const useStyles = createStyles((t) => ({
	root: {
		gap: t.space.xs,
	},
	row: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: t.space.sm,
	},
	input: {
		flex: 1,
		minWidth: 0,
		height: t.size.field,
		paddingHorizontal: t.space.md,
		borderRadius: t.radius.field,
		borderWidth: t.border.ring,
		backgroundColor: t.colors.inset,
		color: t.colors.ink,
		...t.typography.body,
	},
	multiline: {
		height: undefined,
		minHeight: t.size.field + t.space.xl,
		paddingVertical: t.space.md,
		textAlignVertical: 'top',
	},
	error: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: t.space.xs,
	},
}));
