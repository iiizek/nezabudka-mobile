const authMessages: Record<string, string> = {
	'auth/invalid-credential': 'Неверный email или пароль',
	'auth/wrong-password': 'Неверный email или пароль',
	'auth/user-not-found': 'Неверный email или пароль',
	'auth/email-already-in-use': 'Такой email уже зарегистрирован',
	'auth/weak-password': 'Слишком слабый пароль: нужно не меньше 6 символов',
	'auth/invalid-email': 'Некорректный email',
	'auth/network-request-failed': 'Нет связи с сервером. Проверьте интернет',
	'auth/too-many-requests': 'Слишком много попыток. Попробуйте позже',
};

const offlineCodes = ['cloud/timeout', 'unavailable', 'firestore/unavailable', 'auth/network-request-failed'];

function getCode(error: unknown): string {
	if (typeof error === 'object' && error !== null && 'code' in error) {
		return String((error as { code: unknown }).code);
	}
	return '';
}

/** Сообщает, что ошибка означает отсутствие связи с облаком. */
export function isOfflineError(error: unknown): boolean {
	return offlineCodes.includes(getCode(error));
}

/** Превращает ошибку облака в русское сообщение: `auth` для входа и регистрации, `backup` для сохранения и восстановления. */
export function describeCloudError(error: unknown, context: 'auth' | 'backup'): string {
	if (context === 'auth') {
		return authMessages[getCode(error)] ?? 'Не удалось выполнить вход. Попробуйте позже';
	}
	return isOfflineError(error)
		? 'Нет связи с облаком. Проверьте интернет и попробуйте снова'
		: 'Не удалось выполнить операцию. Попробуйте позже';
}
