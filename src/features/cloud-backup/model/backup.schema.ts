import { z } from 'zod';

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const currency = z.enum(['RUB', 'USD', 'EUR']);

const paymentSchema = z.object({
	id: z.string().min(1),
	name: z.string().refine((value) => value.trim() !== ''),
	amount: z.number().finite().positive(),
	currency,
	due: day,
	repeat: z.enum(['once', 'week', 'month', 'year']),
	remindDays: z.union([z.literal(0), z.literal(1), z.literal(3), z.literal(7)]),
	note: z.string(),
});

const historyEntrySchema = z.object({
	id: z.string().min(1),
	paymentId: z.string().min(1),
	paidOn: day,
	amount: z.number().finite(),
	currency,
	previousDue: day,
});

/** Документ копии версии 1 без времени сохранения: его ставит сервер. */
export const backupSchema = z
	.object({
		version: z.literal(1),
		payments: z.array(paymentSchema),
		archived: z.array(paymentSchema),
		history: z.array(historyEntrySchema),
	})
	.refine(
		({ payments, archived }) => {
			const ids = [...payments, ...archived].map((payment) => payment.id);

			return new Set(ids).size === ids.length;
		},
		{ message: 'Повторяющиеся идентификаторы платежей' }
	);
