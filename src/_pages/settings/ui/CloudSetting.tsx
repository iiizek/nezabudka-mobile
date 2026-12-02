import { Link } from 'expo-router';

import { useCloudStore } from '@/features/cloud-backup';
import { useTranslation } from '@/shared/i18n';
import { AppText } from '@/shared/ui/app-text';
import { Button } from '@/shared/ui/button';
import { Island } from '@/shared/ui/island';

import { CloudAccount } from './CloudAccount';

/** Остров «Облачная копия · Firebase»: ожидание, гость, вошедший пользователь или «Облако не настроено». */
export function CloudSetting() {
	const { t } = useTranslation();
	const status = useCloudStore((s) => s.status);

	return (
		<Island accessibilityLabel={t('cloud.a11y')}>
			<AppText variant='label' color='ink2'>
				{t('cloud.title')}
			</AppText>
			{status === 'unconfigured' && <AppText color='ink2'>{t('cloud.unconfigured')}</AppText>}
			{status === 'checking' && <AppText color='ink2'>{t('cloud.checkingLogin')}</AppText>}
			{status === 'guest' && (
				<>
					<AppText color='ink2'>{t('cloud.guestHint')}</AppText>
					<Link href='/login' asChild>
						<Button label={t('cloud.signInOrUp')} />
					</Link>
				</>
			)}
			{status === 'signedIn' && <CloudAccount />}
		</Island>
	);
}
