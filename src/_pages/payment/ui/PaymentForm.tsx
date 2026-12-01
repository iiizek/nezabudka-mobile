import { Link } from 'expo-router';
import { Controller } from 'react-hook-form';
import { KeyboardAvoidingView, ScrollView, View } from 'react-native';

import type { Currency, Payment, PaymentRepeat, RemindDays } from '@/entities/payment';

import { Button } from '@/shared/ui/button';
import { DateField } from '@/shared/ui/date-field';
import { Island } from '@/shared/ui/island';
import { SegmentedControl, type ISegmentOption } from '@/shared/ui/segmented-control';
import { TextField } from '@/shared/ui/text-field';
import { createStyles } from '@/shared/ui/theme';

import { usePaymentForm } from '../lib/hooks/usePaymentForm.hook';
import { LabeledSegments } from './LabeledSegments';

interface IPaymentFormProps {
	payment: Payment | undefined;
}

const currencyOptions: ISegmentOption<Currency>[] = [
	{ value: 'RUB', label: '₽', accessibilityLabel: 'Рубли' },
	{ value: 'USD', label: '$', accessibilityLabel: 'Доллары' },
	{ value: 'EUR', label: '€', accessibilityLabel: 'Евро' },
];

const repeatOptions: ISegmentOption<PaymentRepeat>[] = [
	{ value: 'once', label: 'Разово' },
	{ value: 'week', label: 'Неделя' },
	{ value: 'month', label: 'Месяц' },
	{ value: 'year', label: 'Год' },
];

const remindOptions: ISegmentOption<RemindDays>[] = [
	{ value: 0, label: 'В срок' },
	{ value: 1, label: 'За 1 день' },
	{ value: 3, label: 'За 3 дня' },
	{ value: 7, label: 'За неделю' },
];

/** Форма платежа: поля, проверка и сохранение; кнопка сохранения закреплена под прокруткой. */
export function PaymentForm({ payment }: IPaymentFormProps) {
	const styles = useStyles();
	const { control, save, setFocus } = usePaymentForm(payment);

	return (
		<KeyboardAvoidingView behavior='padding' style={styles.root}>
			<ScrollView keyboardShouldPersistTaps='handled' contentContainerStyle={styles.content}>
				<Island style={styles.fields}>
					<Controller
						control={control}
						name='name'
						render={({ field, fieldState }) => (
							<TextField
								label='Название'
								placeholder='Например, аренда офиса'
								value={field.value}
								onChangeText={field.onChange}
								onBlur={field.onBlur}
								error={fieldState.error?.message}
								returnKeyType='next'
								submitBehavior='submit'
								onSubmitEditing={() => setFocus('amount')}
							/>
						)}
					/>
					<Controller
						control={control}
						name='amount'
						render={({ field, fieldState }) => (
							<TextField
								ref={field.ref}
								label='Сумма'
								placeholder='0'
								value={field.value}
								onChangeText={field.onChange}
								onBlur={field.onBlur}
								error={fieldState.error?.message}
								keyboardType='decimal-pad'
								accessory={
									<Controller
										control={control}
										name='currency'
										render={({ field: currency }) => (
											<SegmentedControl
												compact
												label='Валюта'
												options={currencyOptions}
												value={currency.value}
												onChange={currency.onChange}
											/>
										)}
									/>
								}
							/>
						)}
					/>
					<Controller
						control={control}
						name='due'
						render={({ field }) => (
							<DateField label='Дата платежа' value={field.value} onChange={field.onChange} />
						)}
					/>
					<Controller
						control={control}
						name='repeat'
						render={({ field }) => (
							<LabeledSegments label='Повтор'>
								<SegmentedControl
									label='Повтор'
									options={repeatOptions}
									value={field.value}
									onChange={field.onChange}
								/>
							</LabeledSegments>
						)}
					/>
					<Controller
						control={control}
						name='remindDays'
						render={({ field }) => (
							<LabeledSegments label='Напомнить'>
								<SegmentedControl
									label='Напомнить'
									options={remindOptions}
									value={field.value}
									onChange={field.onChange}
								/>
							</LabeledSegments>
						)}
					/>
					<Controller
						control={control}
						name='note'
						render={({ field }) => (
							<TextField
								label='Заметка'
								placeholder='Номер договора, реквизиты…'
								multiline
								value={field.value}
								onChangeText={field.onChange}
								onBlur={field.onBlur}
							/>
						)}
					/>
				</Island>
				{payment && (
					// Временная ссылка, её заменит блок вложений на шаге 16
					<Link href='/receipt-photo' asChild>
						<Button label='Фото чека' />
					</Link>
				)}
			</ScrollView>
			<View style={styles.footer}>
				<Button label={payment ? 'Сохранить' : 'Добавить платёж'} onPress={save} />
			</View>
		</KeyboardAvoidingView>
	);
}

const useStyles = createStyles((t) => ({
	root: {
		flex: 1,
		backgroundColor: t.colors.canvas,
	},
	content: {
		gap: t.space.xs,
		padding: t.space.xs,
	},
	fields: {
		gap: t.space.lg,
	},
	footer: {
		padding: t.space.xs,
	},
}));
