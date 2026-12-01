import { Stack, useLocalSearchParams } from 'expo-router';

import { Island } from '@/shared/ui/island';

import { StubScreen } from '@/shared/ui/stub-screen';
import { TextField } from '@/shared/ui/text-field';
import { createStyles } from '@/shared/ui/theme';

export function PaymentPage() {
	const { id } = useLocalSearchParams<{ id: string }>();
	const isNew = id === 'new';
	const styles = useStyles();

	return (
		<>
			<Stack.Screen options={{ title: isNew ? 'Новый платёж' : 'Платёж' }} />
			<StubScreen
				description={
					isNew ? 'Форма нового платежа.' : `Карточка платежа «${id}»: форма, вложения, история оплат.`
				}
				links={isNew ? [] : [{ label: 'Фото чека', href: '/receipt-photo' }]}
			>
				{/* Временные образцы состояний поля, их заменит форма платежа на шаге 4 */}
				<Island style={styles.samples}>
					<TextField label='Название' placeholder='Например, аренда' />
					<TextField label='Название' defaultValue='' error='Введите название' />
				</Island>
			</StubScreen>
		</>
	);
}

const useStyles = createStyles((t) => ({
	samples: {
		gap: t.space.lg,
	},
}));
