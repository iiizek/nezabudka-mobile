import { Pressable, View } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';

import { useReceiptPhotoActions, useReceiptPhotosStore } from '@/features/receipt-photos';
import { useTranslation } from '@/shared/i18n';
import { AppText } from '@/shared/ui/app-text';
import { Button } from '@/shared/ui/button';
import { createStyles } from '@/shared/ui/theme';

interface IReceiptPhotoSectionProps {
	paymentId: string;
}

/** Блок «Фото чека» существующего платежа: миниатюра, съёмка и выбор из галереи. */
export function ReceiptPhotoSection({ paymentId }: IReceiptPhotoSectionProps) {
	const styles = useStyles();
	const { t } = useTranslation();
	const router = useRouter();
	const photo = useReceiptPhotosStore((state) => state.photos[paymentId]);
	const { busy, take, pick } = useReceiptPhotoActions(paymentId);

	return (
		<View style={styles.root}>
			<AppText variant='label' color='ink2'>
				{t('receiptPhoto.title')}
			</AppText>
			<View style={styles.row}>
				{photo && (
					<Pressable
						accessibilityRole='imagebutton'
						accessibilityLabel={t('receiptPhoto.open')}
						onPress={() => router.push({ pathname: '/receipt-photo', params: { paymentId } })}
						style={({ pressed }) => [styles.thumbnail, pressed && styles.pressed]}
					>
						<Image
							source={{ uri: photo.uri }}
							contentFit='cover'
							accessibilityLabel={t('receiptPhoto.thumbnail')}
							style={styles.image}
						/>
					</Pressable>
				)}
				<View style={styles.buttons}>
					<Button
						variant='secondary'
						label={photo ? t('receiptPhoto.retake') : t('receiptPhoto.take')}
						onPress={take}
						disabled={busy}
					/>
					<Button variant='secondary' label={t('receiptPhoto.pick')} onPress={pick} disabled={busy} />
				</View>
			</View>
		</View>
	);
}

const useStyles = createStyles((t) => ({
	root: {
		gap: t.space.xs,
	},
	row: {
		flexDirection: 'row',
		gap: t.space.sm,
		alignItems: 'stretch',
	},
	thumbnail: {
		width: 96,
		height: 116,
		borderRadius: t.radius.button,
		overflow: 'hidden',
		backgroundColor: t.colors.inset,
	},
	pressed: {
		opacity: t.opacity.pressed,
	},
	image: {
		flex: 1,
	},
	buttons: {
		flex: 1,
		gap: t.space.xs,
	},
}));
