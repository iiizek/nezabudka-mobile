import { useState } from 'react';
import { View } from 'react-native';
import { Image } from 'expo-image';
import { router, Stack, useLocalSearchParams } from 'expo-router';

import { useReceiptPhotoActions, useReceiptPhotosStore } from '@/features/receipt-photos';
import { usePaymentStore } from '@/entities/payment';
import { formatDateTime, useTranslation } from '@/shared/i18n';
import { AppText } from '@/shared/ui/app-text';
import { Button } from '@/shared/ui/button';
import { Island } from '@/shared/ui/island';
import { createStyles } from '@/shared/ui/theme';

export function ReceiptPhotoPage() {
	const { paymentId = '' } = useLocalSearchParams<{ paymentId: string }>();
	const styles = useStyles();
	const { t } = useTranslation();

	const name = usePaymentStore(
		(s) => [...s.payments, ...s.archived].find((item) => item.id === paymentId)?.name ?? ''
	);

	const photo = useReceiptPhotosStore((s) => s.photos[paymentId]);
	const { busy, take, remove } = useReceiptPhotoActions(paymentId);
	const [failedUri, setFailedUri] = useState<string | null>(null);
	const loadFailed = photo !== undefined && failedUri === photo.uri;

	async function removeAndClose() {
		if (await remove()) router.back();
	}

	return (
		<View style={styles.root}>
			<Stack.Screen options={{ title: t('receiptPhoto.screenTitle', { name }) }} />
			{photo ? (
				<>
					{loadFailed ? (
						<Island style={styles.message}>
							<AppText color='ink2'>{t('receiptPhoto.loadError')}</AppText>
						</Island>
					) : (
						<Image
							source={{ uri: photo.uri }}
							contentFit='contain'
							accessibilityLabel={t('receiptPhoto.fullImage')}
							onError={() => setFailedUri(photo.uri)}
							style={styles.image}
						/>
					)}
					<AppText color='ink2' style={styles.added}>
						{t('receiptPhoto.added', { time: formatDateTime(new Date(photo.addedAt)) })}
					</AppText>
					<View style={styles.buttons}>
						<Button variant='secondary' label={t('receiptPhoto.retake')} onPress={take} disabled={busy} />
						<Button
							variant='danger'
							label={t('receiptPhoto.remove')}
							onPress={removeAndClose}
							disabled={busy}
						/>
					</View>
				</>
			) : (
				<>
					<Island style={styles.message}>
						<AppText color='ink2'>{t('receiptPhoto.empty')}</AppText>
					</Island>
					<Button label={t('common.back')} onPress={() => router.back()} />
				</>
			)}
		</View>
	);
}

const useStyles = createStyles((t) => ({
	root: {
		flex: 1,
		gap: t.space.xs,
		padding: t.space.xs,
		backgroundColor: t.colors.canvas,
	},
	image: {
		flex: 1,
		borderRadius: t.radius.island,
		backgroundColor: t.colors.inset,
	},
	message: {
		flex: 1,
		justifyContent: 'center',
	},
	added: {
		textAlign: 'center',
	},
	buttons: {
		gap: t.space.xs,
	},
}));
