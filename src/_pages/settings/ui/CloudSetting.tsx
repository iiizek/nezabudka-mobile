import { Link } from 'expo-router';

import { useCloudStore } from '@/features/cloud-backup';
import { AppText } from '@/shared/ui/app-text';
import { Button } from '@/shared/ui/button';
import { Island } from '@/shared/ui/island';

import { CloudAccount } from './CloudAccount';

/** Остров «Облачная копия · Firebase»: ожидание, гость, вошедший пользователь или «Облако не настроено». */
export function CloudSetting() {
	const status = useCloudStore((s) => s.status);

	return (
		<Island accessibilityLabel='Облако'>
			<AppText variant='label' color='ink2'>
				Облачная копия · Firebase
			</AppText>
			{status === 'unconfigured' && <AppText color='ink2'>Облако не настроено</AppText>}
			{status === 'checking' && <AppText color='ink2'>Проверяем вход…</AppText>}
			{status === 'guest' && (
				<>
					<AppText color='ink2'>
						Войдите, чтобы хранить копию платежей в облаке и перенести их на другой телефон.
					</AppText>
					<Link href='/login' asChild>
						<Button label='Войти или создать аккаунт' />
					</Link>
				</>
			)}
			{status === 'signedIn' && <CloudAccount />}
		</Island>
	);
}
