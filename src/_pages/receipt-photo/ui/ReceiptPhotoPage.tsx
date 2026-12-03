import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Image } from 'expo-image';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';

import { useReceiptPhotoActions, useReceiptPhotosStore } from '@/features/receipt-photos';
import { usePaymentStore } from '@/entities/payment';
import { formatDateTime, useTranslation } from '@/shared/i18n';
import { AppText } from '@/shared/ui/app-text';
import { Button } from '@/shared/ui/button';
import { Island } from '@/shared/ui/island';
import { createStyles } from '@/shared/ui/theme';

/** Экран «Фото чека»: фото целиком, время добавления, пересъёмка и удаление. */
export function ReceiptPhotoPage() {
	// formatDateTime читает язык в момент вызова и не подписан на его смену.
	'use no memo';

	const { paymentId = '' } = useLocalSearchParams<{ paymentId: string }>();
	const styles = useStyles();
	const { t } = useTranslation();
	const router = useRouter();

	const name = usePaymentStore(
		(state) => [...state.payments, ...state.archived].find((item) => item.id === paymentId)?.name ?? ''
	);

	const photo = useReceiptPhotosStore((state) => state.photos[paymentId]);
	const { busy, take, remove } = useReceiptPhotoActions(paymentId, () => router.back());
	const [failedUri, setFailedUri] = useState<string | null>(null);
	const loadFailed = photo !== undefined && failedUri === photo.uri;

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
						<Pressable
							accessibilityRole='button'
							accessibilityLabel={t('receiptPhoto.remove')}
							onPress={remove}
							disabled={busy}
							style={({ pressed }) => [styles.remove, pressed && styles.pressed]}
						>
							<AppText variant='button' color='onOverdue'>
								{t('receiptPhoto.remove')}
							</AppText>
						</Pressable>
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
	remove: {
		minHeight: t.size.button,
		justifyContent: 'center',
		alignItems: 'center',
		paddingHorizontal: t.space.lg,
		borderRadius: t.radius.button,
		backgroundColor: t.colors.overdue,
	},
	pressed: {
		opacity: t.opacity.pressed,
	},
}));
