import { i18n } from '@/shared/i18n';

import { describeCloudError, isOfflineError } from './cloud-errors.utils';

const err = (code: string) => ({ code });
const authFallback = 'Не удалось выполнить вход. Попробуйте позже';
const offline = 'Нет связи с облаком. Проверьте интернет и попробуйте снова';
const generic = 'Не удалось выполнить операцию. Попробуйте позже';

describe('describeCloudError для входа', () => {
	it.each([
		['auth/invalid-credential', 'Неверный email или пароль'],
		['auth/wrong-password', 'Неверный email или пароль'],
		['auth/user-not-found', 'Неверный email или пароль'],
		['auth/email-already-in-use', 'Такой email уже зарегистрирован'],
		['auth/weak-password', 'Слишком слабый пароль: нужно не меньше 6 символов'],
		['auth/invalid-email', 'Некорректный email'],
		['auth/network-request-failed', 'Нет связи с сервером. Проверьте интернет'],
		['auth/too-many-requests', 'Слишком много попыток. Попробуйте позже'],
		['cloud/timeout', authFallback],
	])('код %s даёт понятное сообщение', (code, message) => {
		expect(describeCloudError(err(code), 'auth')).toBe(message);
	});

	it('неизвестный код и не-ошибка получают общее сообщение', () => {
		expect(describeCloudError(err('auth/something'), 'auth')).toBe(authFallback);
		expect(describeCloudError('boom', 'auth')).toBe(authFallback);
	});
});

describe('describeCloudError для копии', () => {
	it.each(['cloud/timeout', 'unavailable', 'auth/network-request-failed'])('код %s означает нет связи', (code) => {
		expect(describeCloudError(err(code), 'backup')).toBe(offline);
		expect(isOfflineError(err(code))).toBe(true);
	});

	it('отказ правил и неизвестная ошибка получают общее сообщение', () => {
		expect(describeCloudError(err('permission-denied'), 'backup')).toBe(generic);
		expect(describeCloudError(undefined, 'backup')).toBe(generic);
		expect(isOfflineError(err('permission-denied'))).toBe(false);
	});
});

describe('describeCloudError на английском', () => {
	afterEach(async () => {
		await i18n.changeLanguage('ru');
	});

	it('даёт сообщения на языке интерфейса', async () => {
		await i18n.changeLanguage('en');

		expect(describeCloudError(err('auth/invalid-credential'), 'auth')).toBe('Wrong email or password');

		expect(describeCloudError(err('cloud/timeout'), 'backup')).toBe(
			'No connection to the cloud. Check your internet and try again'
		);
	});
});
