import { Link } from 'expo-router';
import { Controller } from 'react-hook-form';
import { KeyboardAvoidingView, ScrollView, View } from 'react-native';

import type { Currency, Payment, PaymentRepeat, RemindDays } from '@/entities/payment';

import { useTranslation } from '@/shared/i18n';
import { Button } from '@/shared/ui/button';
import { DateField } from '@/shared/ui/date-field';
import { Island } from '@/shared/ui/island';
import { SegmentedControl, type ISegmentOption } from '@/shared/ui/segmented-control';
import { TextField } from '@/shared/ui/text-field';
import { createStyles } from '@/shared/ui/theme';

import { usePaymentForm } from '../lib/hooks/usePaymentForm.hook';
import { LabeledSegments } from './LabeledSegments';
import { VoiceNoteSection } from './VoiceNoteSection';

interface IPaymentFormProps {
	payment: Payment | undefined;
}

/** Форма платежа: поля, проверка и сохранение; кнопка сохранения закреплена под прокруткой. */
export function PaymentForm({ payment }: IPaymentFormProps) {
	const styles = useStyles();
	const { t } = useTranslation();
	const { control, save, setFocus } = usePaymentForm(payment);
	const errorText = (message: string | undefined) => (message ? t(message) : undefined);

	const currencyOptions: ISegmentOption<Currency>[] = [
		{ value: 'RUB', label: '₽', accessibilityLabel: t('payment.rub') },
		{ value: 'USD', label: '$', accessibilityLabel: t('payment.usd') },
		{ value: 'EUR', label: '€', accessibilityLabel: t('payment.eur') },
	];
	const repeatOptions: ISegmentOption<PaymentRepeat>[] = [
		{ value: 'once', label: t('payment.repeatOnce') },
		{ value: 'week', label: t('payment.repeatWeek') },
		{ value: 'month', label: t('payment.repeatMonth') },
		{ value: 'year', label: t('payment.repeatYear') },
	];
	const remindOptions: ISegmentOption<RemindDays>[] = [
		{ value: 0, label: t('payment.remindDue') },
		{ value: 1, label: t('payment.remindDay') },
		{ value: 3, label: t('payment.remindDays') },
		{ value: 7, label: t('payment.remindWeek') },
	];

	return (
		<KeyboardAvoidingView behavior='padding' style={styles.root}>
			<ScrollView keyboardShouldPersistTaps='handled' contentContainerStyle={styles.content}>
				<Island style={styles.fields}>
					<Controller
						control={control}
						name='name'
						render={({ field, fieldState }) => (
							<TextField
								label={t('payment.name')}
								placeholder={t('payment.namePlaceholder')}
								value={field.value}
								onChangeText={field.onChange}
								onBlur={field.onBlur}
								error={errorText(fieldState.error?.message)}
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
								label={t('payment.amount')}
								placeholder='0'
								value={field.value}
								onChangeText={field.onChange}
								onBlur={field.onBlur}
								error={errorText(fieldState.error?.message)}
								keyboardType='decimal-pad'
								accessory={
									<Controller
										control={control}
										name='currency'
										render={({ field: currency }) => (
											<SegmentedControl
												compact
												label={t('payment.currency')}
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
							<DateField label={t('payment.due')} value={field.value} onChange={field.onChange} />
						)}
					/>
					<Controller
						control={control}
						name='repeat'
						render={({ field }) => (
							<LabeledSegments label={t('payment.repeat')}>
								<SegmentedControl
									label={t('payment.repeat')}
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
							<LabeledSegments label={t('payment.remind')}>
								<SegmentedControl
									label={t('payment.remind')}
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
								label={t('payment.note')}
								placeholder={t('payment.notePlaceholder')}
								multiline
								value={field.value}
								onChangeText={field.onChange}
								onBlur={field.onBlur}
							/>
						)}
					/>
				</Island>
				{payment && (
					<Island>
						<VoiceNoteSection paymentId={payment.id} />
					</Island>
				)}
				{payment && (
					// Временная ссылка, её заменит блок вложений на шаге 16
					<Link href='/receipt-photo' asChild>
						<Button label={t('payment.receiptPhoto')} />
					</Link>
				)}
			</ScrollView>
			<View style={styles.footer}>
				<Button label={payment ? t('payment.save') : t('payment.add')} onPress={save} />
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
