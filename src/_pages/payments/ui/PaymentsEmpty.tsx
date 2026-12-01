import { Link } from 'expo-router';
import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { usePaymentStore } from '@/entities/payment';

import { AppText } from '@/shared/ui/app-text';
import { Button } from '@/shared/ui/button';
import { Island } from '@/shared/ui/island';
import { createStyles, useTheme } from '@/shared/ui/theme';

const PETALS = [
	{ cx: 12, cy: 7.2 },
	{ cx: 16.57, cy: 10.52 },
	{ cx: 14.82, cy: 15.88 },
	{ cx: 9.18, cy: 15.88 },
	{ cx: 7.43, cy: 10.52 },
];

/** Остров пустого списка: знак-незабудка, подсказка и кнопки «Добавить платёж» и «Заполнить демо-данными». */
export function PaymentsEmpty() {
	const styles = useStyles();
	const theme = useTheme();
	const loadDemoPayments = usePaymentStore((state) => state.loadDemoPayments);

	return (
		<Island style={styles.root}>
			<Svg width={72} height={72} viewBox='0 0 24 24' accessibilityLabel='Незабудка'>
				{PETALS.map((petal) => (
					<Circle key={petal.cx} cx={petal.cx} cy={petal.cy} r={3.6} fill={theme.colors.primary} />
				))}
				<Circle cx={12} cy={12} r={2.3} fill={theme.colors.soon} />
			</Svg>
			<View style={styles.texts}>
				<AppText variant='cardTitle'>Платежей пока нет</AppText>
				<AppText color='ink2' style={styles.hint}>
					Добавьте первый платёж или посмотрите, как всё выглядит, на демо-данных.
				</AppText>
			</View>
			<View style={styles.actions}>
				<Link href={{ pathname: '/payment/[id]', params: { id: 'new' } }} asChild>
					<Button label='Добавить платёж' />
				</Link>
				<Button label='Заполнить демо-данными' variant='secondary' onPress={loadDemoPayments} />
			</View>
		</Island>
	);
}

const useStyles = createStyles((t) => ({
	root: {
		alignItems: 'center',
		gap: t.space.lg,
	},
	texts: {
		alignItems: 'center',
		gap: t.space.xs,
	},
	hint: {
		textAlign: 'center',
	},
	actions: {
		alignSelf: 'stretch',
		gap: t.space.sm,
	},
}));
