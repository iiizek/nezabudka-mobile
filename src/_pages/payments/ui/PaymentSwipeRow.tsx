import { type ReactNode, useRef } from 'react';
import { View } from 'react-native';
import ReanimatedSwipeable, {
	type SwipeableMethods,
	SwipeDirection,
} from 'react-native-gesture-handler/ReanimatedSwipeable';
import IconCheck from '@tabler/icons-react-native/IconCheck';
import IconTrash from '@tabler/icons-react-native/IconTrash';

import { useTranslation } from '@/shared/i18n';
import { AppText } from '@/shared/ui/app-text';
import { Icon } from '@/shared/ui/icons';
import { createStyles, useTheme } from '@/shared/ui/theme';

interface IPaymentSwipeRowProps {
	/** Вызывается при свайпе вправо; строка к этому моменту уже закрыта. */
	onPay: () => void;
	/** Вызывается при свайпе влево; `close` возвращает карточку на место, если удаление не подтверждено. */
	onRequestDelete: (close: () => void) => void;
	children: ReactNode;
}

/** Оборачивает карточку платежа: свайп вправо отмечает оплату, свайп влево просит удалить. */
export function PaymentSwipeRow({ onPay, onRequestDelete, children }: IPaymentSwipeRowProps) {
	const styles = useStyles();
	const theme = useTheme();
	const { t } = useTranslation();
	const ref = useRef<SwipeableMethods>(null);

	const handleOpen = (direction: SwipeDirection) => {
		const close = () => ref.current?.close();

		if (direction === SwipeDirection.RIGHT) {
			close();
			onPay();
		} else {
			onRequestDelete(close);
		}
	};

	return (
		<ReanimatedSwipeable
			ref={ref}
			containerStyle={styles.container}
			overshootLeft={false}
			overshootRight={false}
			onSwipeableOpen={handleOpen}
			renderLeftActions={() => (
				<View style={[styles.action, styles.pay]}>
					<Icon icon={IconCheck} color={theme.colors.onPaid} />
					<AppText variant='label' color='onPaid'>
						{t('payments.paid')}
					</AppText>
				</View>
			)}
			renderRightActions={() => (
				<View style={[styles.action, styles.remove]}>
					<Icon icon={IconTrash} color={theme.colors.onOverdue} />
					<AppText variant='label' color='onOverdue'>
						{t('common.delete')}
					</AppText>
				</View>
			)}
		>
			{children}
		</ReanimatedSwipeable>
	);
}

const useStyles = createStyles((t) => ({
	// Подложки свайпа лежат под карточкой всегда; скругление контейнера прячет их уголки.
	container: {
		borderRadius: t.radius.island,
		overflow: 'hidden',
	},
	action: {
		width: t.size.touch * 2 + t.space.md,
		minHeight: t.size.touch,
		alignItems: 'center',
		justifyContent: 'center',
		gap: t.space.xs,
	},
	pay: {
		backgroundColor: t.colors.paid,
	},
	remove: {
		backgroundColor: t.colors.overdue,
	},
}));
