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

const offlineCodes = ['cloud/timeout', 'unavailable', 'auth/network-request-failed'];

/** Превращает ошибку облака в понятное сообщение; `context` — вход в аккаунт или работа с копией. */
export function describeCloudError(error: unknown, context: 'auth' | 'backup'): string {
	const code = String((error as { code?: unknown } | null)?.code);

	if (context === 'auth') return i18n.t(authMessages[code] ?? 'cloud.errors.authFailed');

	return i18n.t(offlineCodes.includes(code) ? 'cloud.errors.backupOffline' : 'cloud.errors.backupFailed');
}
