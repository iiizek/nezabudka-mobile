import { StubScreen } from '@/shared/ui/stub-screen';

export function SettingsPage() {
	return (
		<StubScreen
			title='Настройки'
			description='Облако, тема, язык, уведомления, календарь и данные.'
			links={[{ label: 'Войти в облако', href: '/login' }]}
		/>
	);
}
