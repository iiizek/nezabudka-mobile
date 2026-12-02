import { z } from 'zod';

export const loginFormSchema = z.object({
	email: z.string().trim().min(1, 'Введите email').email('Введите корректный email'),
	password: z.string().min(1, 'Введите пароль').min(6, 'Пароль не короче 6 символов'),
});

/** Значения полей формы входа. */
export type LoginFormInput = z.input<typeof loginFormSchema>;

/** Проверенные значения: email без пробелов по краям. */
export type LoginFormValues = z.output<typeof loginFormSchema>;
