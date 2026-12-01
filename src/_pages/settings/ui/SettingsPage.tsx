import { StubScreen } from '@/shared/ui/stub-screen';

import { ThemeModeSetting } from './ThemeModeSetting';

export function SettingsPage() {
	return (
		<StubScreen
			title='Настройки'
			description='Облако, язык, уведомления, календарь и данные.'
			links={[{ label: 'Войти в облако', href: '/login' }]}
		>
			<ThemeModeSetting />
		</StubScreen>
	);
}
