import { Stack, useLocalSearchParams } from 'expo-router';

import { StubScreen } from '@/shared/ui/stub-screen';

export function PaymentPage() {
	const { id } = useLocalSearchParams<{ id: string }>();
	const isNew = id === 'new';

	return (
		<>
			<Stack.Screen options={{ title: isNew ? 'Новый платёж' : 'Платёж' }} />
			<StubScreen
				title={isNew ? 'Новый платёж' : 'Платёж'}
				description={
					isNew ? 'Форма нового платежа.' : `Карточка платежа «${id}»: форма, вложения, история оплат.`
				}
				links={isNew ? [] : [{ label: 'Фото чека', href: '/receipt-photo' }]}
			/>
		</>
	);
}
