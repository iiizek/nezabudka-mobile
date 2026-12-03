import { loginFormSchema } from './loginForm.schema';

function errors(values: { email: string; password: string }) {
	const result = loginFormSchema.safeParse(values);

	if (result.success) return {};

	return Object.fromEntries(
		Object.entries(result.error.formErrors.fieldErrors).map(([field, messages]) => [field, messages?.[0]])
	);
}

describe('loginFormSchema', () => {
	it('требует email и пароль при пустых значениях', () => {
		expect(errors({ email: '', password: '' })).toEqual({
			email: 'errors.emailRequired',
			password: 'errors.passwordRequired',
		});
	});

	it('отклоняет email, не похожий на адрес', () => {
		expect(errors({ email: 'ivan', password: 'secret1' })).toEqual({ email: 'errors.emailInvalid' });
	});

	it('отклоняет email из одних пробелов', () => {
		expect(errors({ email: '   ', password: 'secret1' })).toEqual({ email: 'errors.emailRequired' });
	});

	it('убирает пробелы по краям email', () => {
		const result = loginFormSchema.parse({ email: '  a@b.ru ', password: 'secret1' });

		expect(result.email).toBe('a@b.ru');
	});

	it('отклоняет пароль из 5 символов и принимает из 6', () => {
		expect(errors({ email: 'a@b.ru', password: '12345' })).toEqual({ password: 'errors.passwordShort' });
		expect(errors({ email: 'a@b.ru', password: '123456' })).toEqual({});
	});

	it('не обрезает пробелы в пароле', () => {
		expect(loginFormSchema.parse({ email: 'a@b.ru', password: ' 12345 ' }).password).toBe(' 12345 ');
	});
});
