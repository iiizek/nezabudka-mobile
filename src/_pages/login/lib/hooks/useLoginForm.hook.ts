import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';

import { signIn, signUp } from '@/features/cloud-backup';

import { type LoginFormInput, loginFormSchema, type LoginFormValues } from '../../model/loginForm.schema';

export type AuthMode = 'signIn' | 'signUp';

/** Готовит форму входа: проверка полей, режим «Вход / Регистрация», запрос и ошибка сервера. */
export function useLoginForm() {
	const sending = useRef(false);
	const [mode, setMode] = useState<AuthMode>('signIn');
	const [pending, setPending] = useState(false);
	const [serverError, setServerError] = useState<string | null>(null);

	const form = useForm<LoginFormInput, unknown, LoginFormValues>({
		resolver: zodResolver(loginFormSchema),
		defaultValues: { email: '', password: '' },
		mode: 'onSubmit',
		reValidateMode: 'onChange',
	});

	async function send({ email, password }: LoginFormValues) {
		// Состояние обновляется после рендера, поэтому второе нажатие ловит флаг в ref.
		if (sending.current) return;

		sending.current = true;
		setPending(true);
		setServerError(null);

		const result = await (mode === 'signIn' ? signIn : signUp)(email, password);

		sending.current = false;
		setPending(false);

		if (result.ok) router.back();
		else setServerError(result.message);
	}

	const submit = () => void form.handleSubmit(send)();

	return { control: form.control, setFocus: form.setFocus, mode, setMode, pending, serverError, submit };
}
