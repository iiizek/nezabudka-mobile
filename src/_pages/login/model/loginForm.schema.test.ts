import { type LoginFormInput, loginFormSchema } from './loginForm.schema';

/** Возвращает то, что увидит пользователь: у каждого поля только первую ошибку. */
function getErrors(values: LoginFormInput) {
	const errors = loginFormSchema.safeParse(values).error?.flatten().fieldErrors;

	return { email: errors?.email?.[0], password: errors?.password?.[0] };
}

describe('форма входа', () => {
	it('требует почту и пароль', () => {
		expect(getErrors({ email: '', password: '' })).toEqual({
			email: 'errors.emailRequired',
			password: 'errors.passwordRequired',
		});
	});

	it('отклоняет неверный адрес и пароль короче шести символов', () => {
		expect(getErrors({ email: 'ivan', password: '12345' })).toEqual({
			email: 'errors.emailInvalid',
			password: 'errors.passwordShort',
		});
	});

	it('принимает пароль из шести символов и убирает пробелы вокруг почты', () => {
		expect(loginFormSchema.parse({ email: ' a@b.ru ', password: '123456' })).toEqual({
			email: 'a@b.ru',
			password: '123456',
		});
	});
});
