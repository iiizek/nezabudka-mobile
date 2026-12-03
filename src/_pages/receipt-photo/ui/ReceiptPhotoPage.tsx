import { useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { router, Stack, useLocalSearchParams } from 'expo-router';

import { useReceiptPhotoActions, useReceiptPhotosStore } from '@/features/receipt-photos';
import { usePaymentStore } from '@/entities/payment';
import { formatDateTime, useTranslation } from '@/shared/i18n';
import { AppText } from '@/shared/ui/app-text';
import { Button } from '@/shared/ui/button';
import { Island } from '@/shared/ui/island';
import { createStyles, useTheme } from '@/shared/ui/theme';

export function ReceiptPhotoPage() {
	const { paymentId = '' } = useLocalSearchParams<{ paymentId: string }>();
	const styles = useStyles();
	const theme = useTheme();
	const insets = useSafeAreaInsets();
	const { t } = useTranslation();

	const name = usePaymentStore(
		(s) => [...s.payments, ...s.archived].find((item) => item.id === paymentId)?.name ?? ''
	);

	const savedPhoto = useReceiptPhotosStore((s) => s.photos[paymentId]);
	const [photo, setPhoto] = useState(savedPhoto);
	const { busy, take, remove } = useReceiptPhotoActions(paymentId);
	const [failedUri, setFailedUri] = useState<string | null>(null);
	const loadFailed = photo !== undefined && failedUri === photo.uri;

	// Удалённое фото остаётся на экране, пока он закрывается, иначе на миг появилось бы сообщение «Фото нет».
	if (savedPhoto && savedPhoto !== photo) setPhoto(savedPhoto);

	async function removeAndClose() {
		if (await remove()) router.back();
	}

	return (
		<View style={[styles.root, { paddingBottom: insets.bottom + theme.space.xs }]}>
			<Stack.Screen options={{ title: t('receiptPhoto.screenTitle', { name }) }} />
			{photo ? (
				<>
					{loadFailed ? (
						<Island style={styles.message}>
							<AppText color='ink2' style={styles.text}>
								{t('receiptPhoto.loadError')}
							</AppText>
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
					<Island style={styles.actions}>
						<AppText variant='caption' color='ink2' style={styles.text}>
							{t('receiptPhoto.added', { time: formatDateTime(new Date(photo.addedAt)) })}
						</AppText>
						<Button variant='secondary' label={t('receiptPhoto.retake')} onPress={take} disabled={busy} />
						<Button
							variant='danger'
							label={t('receiptPhoto.remove')}
							onPress={removeAndClose}
							disabled={busy}
						/>
					</Island>
				</>
			) : (
				<>
					<Island style={styles.message}>
						<AppText color='ink2' style={styles.text}>
							{t('receiptPhoto.empty')}
						</AppText>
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
	text: {
		textAlign: 'center',
	},
	actions: {
		gap: t.space.sm,
	},
}));
