import { Pressable, View } from 'react-native';

import { useTranslation } from '@/shared/i18n';
import { AppText } from '@/shared/ui/app-text';
import { createStyles } from '@/shared/ui/theme';

interface IPaymentUndoSnackProps {
	message: string;
	onUndo: () => void;
}

/** Плашка внизу экрана после оплаты: сообщение и кнопка «Отменить». */
export function PaymentUndoSnack({ message, onUndo }: IPaymentUndoSnackProps) {
	const styles = useStyles();
	const { t } = useTranslation();

	return (
		<View style={styles.snack} role='status' accessibilityLiveRegion='polite'>
			<AppText variant='body' color='onTooltip' style={styles.message}>
				{message}
			</AppText>
			<Pressable
				accessibilityRole='button'
				accessibilityLabel={t('payments.undoA11y')}
				onPress={onUndo}
				style={({ pressed }) => [styles.undo, pressed && styles.pressed]}
			>
				<AppText variant='button' color='primary'>
					{t('payments.undo')}
				</AppText>
			</Pressable>
		</View>
	);
}

const useStyles = createStyles((t) => ({
	snack: {
		position: 'absolute',
		left: t.space.xs,
		right: t.space.xs,
		bottom: t.space.xs,
		flexDirection: 'row',
		alignItems: 'center',
		gap: t.space.sm,
		paddingLeft: t.space.lg,
		paddingRight: t.space.sm,
		borderRadius: t.radius.island,
		backgroundColor: t.colors.tooltip,
	},
	message: {
		flex: 1,
		paddingVertical: t.space.md,
	},
	undo: {
		minWidth: t.size.touch,
		minHeight: t.size.touch,
		justifyContent: 'center',
		alignItems: 'center',
		paddingHorizontal: t.space.md,
	},
	pressed: {
		opacity: t.opacity.pressed,
	},
}));
