import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';

import { signIn, signUp } from '@/features/cloud-backup';
import { useOperation } from '@/shared/lib/useOperation.hook';

import { type LoginFormInput, loginFormSchema, type LoginFormValues } from '../../model/loginForm.schema';

export type AuthMode = 'signIn' | 'signUp';

/** Готовит форму входа и регистрации: проверку полей, запрос и ошибку сервера. */
export function useLoginForm() {
	const [mode, setMode] = useState<AuthMode>('signIn');
	const [serverError, setServerError] = useState<string | null>(null);
	const { operation, run } = useOperation<'send'>();

	const form = useForm<LoginFormInput, unknown, LoginFormValues>({
		resolver: zodResolver(loginFormSchema),
		defaultValues: { email: '', password: '' },
		mode: 'onSubmit',
		reValidateMode: 'onChange',
	});

	const send = ({ email, password }: LoginFormValues) =>
		run('send', async () => {
			setServerError(null);

			const result = mode === 'signIn' ? await signIn(email, password) : await signUp(email, password);

			if (result.ok) router.back();
			else setServerError(result.message);
		});

	const submit = () => void form.handleSubmit(send)();

	return {
		control: form.control,
		setFocus: form.setFocus,
		mode,
		setMode,
		pending: operation !== null,
		serverError,
		submit,
	};
}
