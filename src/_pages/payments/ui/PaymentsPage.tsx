import IconPlus from '@tabler/icons-react-native/IconPlus';
import { Link } from 'expo-router';
import { View } from 'react-native';

import { PaymentCard } from '@/entities/payment';

import { IconButton } from '@/shared/ui/icon-button';
import { StubScreen } from '@/shared/ui/stub-screen';
import { createStyles } from '@/shared/ui/theme';

function daysFromToday(offset: number) {
	const date = new Date();
	date.setDate(date.getDate() + offset);
	return date;
}

export function PaymentsPage() {
	const styles = useStyles();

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
		>
			{/* Временные образцы состояний карточки, их заменит список платежей на шаге 5 */}
			<View style={styles.samples}>
				<PaymentCard name='Аренда офиса' amount={45000} currency='RUB' due={daysFromToday(-1)} />
				<PaymentCard name='Хостинг' amount={12} currency='USD' due={daysFromToday(3)} />
				<PaymentCard name='Подписка на музыку' amount={299} currency='RUB' due={daysFromToday(21)} />
			</View>
		</StubScreen>
	);
}

const useStyles = createStyles((t) => ({
	samples: {
		gap: t.space.xs,
	},
}));
