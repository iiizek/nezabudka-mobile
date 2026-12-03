import { z } from 'zod';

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
	currency: z.enum(['RUB', 'USD', 'EUR']),
	due: z.date(),
	repeat: z.enum(['once', 'week', 'month', 'year']),
	remindDays: z.union([z.literal(0), z.literal(1), z.literal(3), z.literal(7)]),
	note: z.string(),
});

/** Значения полей формы: сумма и срок ещё в виде, в котором их вводит пользователь. */
export type PaymentFormInput = z.input<typeof paymentFormSchema>;

/** Проверенные значения, которые получает сохранение: сумма числом. */
export type PaymentFormValues = z.output<typeof paymentFormSchema>;
