import { View } from 'react-native';

import { useCloudStore } from '@/features/cloud-backup';
import { useTranslation } from '@/shared/i18n';
import { AppText } from '@/shared/ui/app-text';
import { Island } from '@/shared/ui/island';
import { createStyles } from '@/shared/ui/theme';

import { LoginForm } from './LoginForm';

/** Экран «Облако»: форма входа и регистрации или пояснение, что облако не настроено. */
export function LoginPage() {
	const styles = useStyles();
	const { t } = useTranslation();
	const unconfigured = useCloudStore((s) => s.status === 'unconfigured');

	if (!unconfigured) return <LoginForm />;

	return (
		<View style={styles.root}>
			<Island>
				<AppText color='ink2'>{t('cloud.unconfigured')}</AppText>
			</Island>
		</View>
	);
}

const useStyles = createStyles((t) => ({
	root: {
		flex: 1,
		padding: t.space.xs,
		backgroundColor: t.colors.canvas,
	},
}));
