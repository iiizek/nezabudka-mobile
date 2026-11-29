import { StubScreen } from '@/shared/ui/stub-screen';

export function PaymentsPage() {
	return (
		<StubScreen
			title='Платежи'
			description='Список платежей по месяцам. Появится на шаге 5.'
			links={[
				{ label: 'Открыть платёж «Аренда офиса»', href: { pathname: '/payment/[id]', params: { id: 'rent' } } },
				{ label: 'Новый платёж', href: { pathname: '/payment/[id]', params: { id: 'new' } } },
			]}
		/>
	);
}
