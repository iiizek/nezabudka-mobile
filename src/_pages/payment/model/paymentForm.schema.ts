import { z } from 'zod';

import { currencies, remindDayOptions, type RemindDays, repeats } from '@/entities/payment';
import { isOneOf } from '@/shared/lib/is-one-of';

import { parseAmount } from '../lib/paymentForm.utils';

const amountSchema = z
	.string()
	.refine((value) => value.trim() !== '', 'errors.amountRequired')
	.transform((value, ctx) => {
		const amount = parseAmount(value);

		if (amount === null || amount <= 0) {
			ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'errors.amountPositive' });

			return z.NEVER;
		}

		return amount;
	});

export const paymentFormSchema = z.object({
	name: z.string().trim().min(1, 'errors.nameRequired'),
	amount: amountSchema,
	currency: z.enum(currencies),
	due: z.date(),
	repeat: z.enum(repeats),
	remindDays: z.custom<RemindDays>((value) => isOneOf(remindDayOptions, value)),
	note: z.string(),
});

/** Что лежит в полях: сумма ещё строкой, как её ввели. */
export type PaymentFormInput = z.input<typeof paymentFormSchema>;

/** Что получает сохранение: сумма уже числом. */
export type PaymentFormValues = z.output<typeof paymentFormSchema>;
