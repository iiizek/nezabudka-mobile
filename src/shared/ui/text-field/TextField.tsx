import { type ComponentProps, type ReactNode, useState } from 'react';
import { TextInput, type TextInputProps, View } from 'react-native';
import IconAlertCircle from '@tabler/icons-react-native/IconAlertCircle';

import { AppText } from '../app-text';
import { Icon } from '../icons';
import { LabeledField } from '../labeled-field';
import { createStyles, useTheme } from '../theme';

interface ITextFieldProps extends Omit<TextInputProps, 'style'> {
	label: string;
	ref?: ComponentProps<typeof TextInput>['ref'];
	error?: string;
	/** Элемент справа от ввода, например переключатель валюты. */
	accessory?: ReactNode;
}

export function TextField({ label, error, accessory, multiline, onFocus, onBlur, ...props }: ITextFieldProps) {
	const theme = useTheme();
	const styles = useStyles();
	const [focused, setFocused] = useState(false);

	return (
		<LabeledField label={label}>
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
					style={[
						styles.input,
						multiline && styles.multiline,
						focused && styles.focused,
						error && styles.invalid,
					]}
				/>
				{accessory}
			</View>
			{error && (
				<View role='alert' style={styles.error}>
					<Icon icon={IconAlertCircle} color={theme.colors.overdueInk} size={theme.size.iconSmall} />
					<AppText variant='caption' color='overdueInk'>
						{error}
					</AppText>
				</View>
			)}
		</LabeledField>
	);
}

const useStyles = createStyles((t) => ({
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
		borderColor: 'transparent',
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
	focused: {
		borderColor: t.colors.focus,
	},
	invalid: {
		borderColor: t.colors.overdueInk,
	},
	error: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: t.space.xs,
	},
}));
