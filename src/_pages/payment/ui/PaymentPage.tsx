import { Stack, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { usePaymentStore } from '@/entities/payment';

import { useTranslation } from '@/shared/i18n';
import { AppText } from '@/shared/ui/app-text';
import { Island } from '@/shared/ui/island';
import { createStyles } from '@/shared/ui/theme';

import { PaymentForm } from './PaymentForm';

/** Экран платежа: форма нового платежа при `id === 'new'`, иначе правка существующего. */
export function PaymentPage() {
	const { id } = useLocalSearchParams<{ id: string }>();
	const isNew = id === 'new';
	const payment = usePaymentStore((state) => state.payments.find((item) => item.id === id));
	const styles = useStyles();
	const { t } = useTranslation();

	return (
		<>
			<Stack.Screen options={{ title: isNew ? t('screens.newPayment') : t('screens.payment') }} />
			{isNew || payment ? (
				<PaymentForm key={id} payment={payment} />
			) : (
				<View style={styles.root}>
					<Island>
						<AppText color='ink2'>{t('payment.notFound')}</AppText>
					</Island>
				</View>
			)}
		</>
	);
}

const useStyles = createStyles((t) => ({
	root: {
		flex: 1,
		padding: t.space.xs,
		backgroundColor: t.colors.canvas,
	},
}));
