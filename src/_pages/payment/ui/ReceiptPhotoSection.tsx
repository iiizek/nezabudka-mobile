import { Pressable, View } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';

import { useReceiptPhotoActions, useReceiptPhotosStore } from '@/features/receipt-photos';
import { useTranslation } from '@/shared/i18n';
import { Button } from '@/shared/ui/button';
import { LabeledField } from '@/shared/ui/labeled-field';
import { createStyles } from '@/shared/ui/theme';

interface IReceiptPhotoSectionProps {
	paymentId: string;
}

export function ReceiptPhotoSection({ paymentId }: IReceiptPhotoSectionProps) {
	const styles = useStyles();
	const { t } = useTranslation();
	const photo = useReceiptPhotosStore((s) => s.photos[paymentId]);
	const { busy, take, pick } = useReceiptPhotoActions(paymentId);

	return (
		<LabeledField label={t('receiptPhoto.title')}>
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
		</LabeledField>
	);
}

const useStyles = createStyles((t) => ({
	row: {
		flexDirection: 'row',
		gap: t.space.sm,
		alignItems: 'stretch',
	},
	thumbnail: {
		width: 96,
		borderRadius: t.radius.button,
		overflow: 'hidden',
		backgroundColor: t.colors.inset,
	},
	pressed: {
		opacity: t.opacity.pressed,
	},
	// Картинка не влияет на размер строки, и её высоту задают две кнопки рядом.
	image: {
		position: 'absolute',
		top: 0,
		right: 0,
		bottom: 0,
		left: 0,
	},
	buttons: {
		flex: 1,
		gap: t.space.xs,
	},
}));
