import { z } from 'zod';

export const loginFormSchema = z.object({
	email: z.string().trim().min(1, 'errors.emailRequired').email('errors.emailInvalid'),
	password: z.string().min(1, 'errors.passwordRequired').min(6, 'errors.passwordShort'),
});

/** Значения полей формы входа. */
export type LoginFormInput = z.input<typeof loginFormSchema>;

/** Проверенные значения: email без пробелов по краям. */
export type LoginFormValues = z.output<typeof loginFormSchema>;
