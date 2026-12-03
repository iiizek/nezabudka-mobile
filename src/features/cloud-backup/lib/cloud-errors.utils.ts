import { i18n } from '@/shared/i18n';

const authMessages: Record<string, string> = {
	'auth/invalid-credential': 'cloud.errors.badCredentials',
	'auth/wrong-password': 'cloud.errors.badCredentials',
	'auth/user-not-found': 'cloud.errors.badCredentials',
	'auth/email-already-in-use': 'cloud.errors.emailInUse',
	'auth/weak-password': 'cloud.errors.weakPassword',
	'auth/invalid-email': 'cloud.errors.invalidEmail',
	'auth/network-request-failed': 'cloud.errors.serverOffline',
	'auth/too-many-requests': 'cloud.errors.tooManyRequests',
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

/** Превращает ошибку облака в сообщение на языке интерфейса: `auth` для входа и регистрации, `backup` для сохранения и восстановления. */
export function describeCloudError(error: unknown, context: 'auth' | 'backup'): string {
	if (context === 'auth') {
		return i18n.t(authMessages[getCode(error)] ?? 'cloud.errors.authFailed');
	}

	return i18n.t(isOfflineError(error) ? 'cloud.errors.backupOffline' : 'cloud.errors.backupFailed');
}
