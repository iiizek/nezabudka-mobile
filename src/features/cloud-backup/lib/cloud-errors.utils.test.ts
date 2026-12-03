import { describeCloudError } from './cloud-errors.utils';

describe('сообщение об ошибке облака', () => {
	it('при входе объясняет знакомую ошибку, а незнакомую описывает в общих словах', () => {
		expect(describeCloudError({ code: 'auth/invalid-credential' }, 'auth')).toBe('Неверный email или пароль');
		expect(describeCloudError({ code: 'auth/new' }, 'auth')).toBe('Не удалось выполнить вход. Попробуйте позже');
		expect(describeCloudError(undefined, 'auth')).toBe('Не удалось выполнить вход. Попробуйте позже');
	});

	it('при работе с копией отличает отсутствие связи от отказа сервера', () => {
		expect(describeCloudError({ code: 'cloud/timeout' }, 'backup')).toBe(
			'Нет связи с облаком. Проверьте интернет и попробуйте снова'
		);

		expect(describeCloudError({ code: 'permission-denied' }, 'backup')).toBe(
			'Не удалось выполнить операцию. Попробуйте позже'
		);
	});
});
