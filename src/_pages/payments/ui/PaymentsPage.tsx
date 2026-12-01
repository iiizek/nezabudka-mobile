import IconPlus from '@tabler/icons-react-native/IconPlus';
import { Link } from 'expo-router';

import { IconButton } from '@/shared/ui/icon-button';
import { StubScreen } from '@/shared/ui/stub-screen';

export function PaymentsPage() {
	return (
		<StubScreen
			title='Платежи'
			headerActions={
				<Link href={{ pathname: '/payment/[id]', params: { id: 'new' } }} asChild>
					<IconButton icon={IconPlus} variant='primary' accessibilityLabel='Новый платёж' />
				</Link>
			}
			description='Список платежей по месяцам. Появится на шаге 5.'
			links={[
				{ label: 'Открыть платёж «Аренда офиса»', href: { pathname: '/payment/[id]', params: { id: 'rent' } } },
			]}
		/>
	);
}
