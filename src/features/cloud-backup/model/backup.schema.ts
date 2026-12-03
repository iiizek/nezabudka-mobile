import { z } from 'zod';

import { currencies, remindDayOptions, type RemindDays, repeats } from '@/entities/payment';
import { isOneOf } from '@/shared/lib/is-one-of';

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

const paymentSchema = z.object({
	id: z.string().min(1),
	name: z.string().refine((value) => value.trim() !== ''),
	amount: z.number().finite().positive(),
	currency: z.enum(currencies),
	due: day,
	repeat: z.enum(repeats),
	remindDays: z.custom<RemindDays>((value) => isOneOf(remindDayOptions, value)),
	note: z.string(),
});

const historyEntrySchema = z.object({
	id: z.string().min(1),
	paymentId: z.string().min(1),
	paidOn: day,
	amount: z.number().finite(),
	currency: z.enum(currencies),
	previousDue: day,
});

export const backupSchema = z
	.object({
		version: z.literal(1),
		payments: z.array(paymentSchema),
		archived: z.array(paymentSchema),
		history: z.array(historyEntrySchema),
	})
	.refine(({ payments, archived }) => {
		const ids = [...payments, ...archived].map((payment) => payment.id);

		return new Set(ids).size === ids.length;
	}, 'Повторяющиеся идентификаторы платежей');
