import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import IconArrowLeft from '@tabler/icons-react-native/IconArrowLeft';
import { type NativeStackHeaderProps, router } from 'expo-router';

import { useTranslation } from '@/shared/i18n';
import { IconButton } from '@/shared/ui/icon-button';
import { ScreenHeader } from '@/shared/ui/screen-header';
import { createStyles } from '@/shared/ui/theme';

/** Шапка экранов, которые открываются поверх вкладок: такая же, как у вкладок, но с кнопкой «Назад». */
export function StackHeader({ options, back }: NativeStackHeaderProps) {
	const insets = useSafeAreaInsets();
	const styles = useStyles();
	const { t } = useTranslation();

	return (
		<View style={[styles.root, { paddingTop: insets.top }]}>
			<ScreenHeader
				title={options.title ?? ''}
				backButton={
					back && (
						<IconButton
							icon={IconArrowLeft}
							accessibilityLabel={t('common.back')}
							onPress={() => router.back()}
						/>
					)
				}
			/>
		</View>
	);
}

const useStyles = createStyles((t) => ({
	root: {
		paddingHorizontal: t.space.xs,
		backgroundColor: t.colors.canvas,
	},
}));
