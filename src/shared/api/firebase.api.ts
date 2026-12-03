import type { Persistence } from 'firebase/auth';

const OPERATION_TIMEOUT_MS = 15_000;

/** Пользователь облака: то, что приложению нужно знать об аккаунте. */
export interface ICloudUser {
	uid: string;
	email: string;
}

/** Документ копии, как он лежит в Firestore; время сохранения ставит сервер. */
export interface IBackupRecord {
	savedAt: Date | null;
	data: Record<string, unknown>;
}

/** Ошибка облака с кодом в стиле Firebase, например `cloud/timeout`. */
export class CloudError extends Error {
	readonly code: string;

	constructor(code: string) {
		super(code);
		this.name = 'CloudError';
		this.code = code;
	}
}

/** Возвращает `true`, если в окружении заданы все четыре ключа Firebase. */
export function isCloudConfigured(): boolean {
	return [
		process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
		process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
		process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
		process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
	].every((value) => typeof value === 'string' && value.trim() !== '');
}

/** Отклоняет обещание ошибкой `cloud/timeout`, если оно не завершилось за заданное время. */
export function withTimeout<T>(promise: Promise<T>, ms: number = OPERATION_TIMEOUT_MS): Promise<T> {
	let timer: ReturnType<typeof setTimeout> | undefined;

	const timeout = new Promise<never>((_, reject) => {
		timer = setTimeout(() => reject(new CloudError('cloud/timeout')), ms);
	});

	return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

let sdkPromise: ReturnType<typeof loadSdk> | null = null;

async function loadSdk() {
	const [{ initializeApp, getApp, getApps }, authModule, firestoreModule, { default: AsyncStorage }] =
		await Promise.all([
			import('firebase/app'),
			import('firebase/auth'),
			import('firebase/firestore'),
			import('@react-native-async-storage/async-storage'),
		]);

	// Metro берёт сборку для React Native, но типы пакета её не описывают.
	const { getReactNativePersistence } = authModule as unknown as {
		getReactNativePersistence: (storage: typeof AsyncStorage) => Persistence;
	};

	const app = getApps().length
		? getApp()
		: initializeApp({
				apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
				authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
				projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
				appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
			});

	let auth;

	try {
		auth = authModule.initializeAuth(app, {
			persistence: getReactNativePersistence(AsyncStorage),
		});
	} catch {
		// Повторная инициализация при горячей перезагрузке: берём уже созданный экземпляр.
		auth = authModule.getAuth(app);
	}

	let db;

	try {
		db = firestoreModule.initializeFirestore(app, { experimentalAutoDetectLongPolling: true });
	} catch {
		db = firestoreModule.getFirestore(app);
	}

	return { auth, db, authModule, firestoreModule };
}

function getSdk() {
	if (!isCloudConfigured()) throw new CloudError('cloud/not-configured');

	sdkPromise ??= loadSdk();

	return sdkPromise;
}

function toUser(user: { uid: string; email: string | null } | null): ICloudUser | null {
	return user ? { uid: user.uid, email: user.email ?? '' } : null;
}

/** Сообщает о текущем пользователе и каждом его изменении; возвращает функцию отписки. */
export function watchCloudUser(callback: (user: ICloudUser | null) => void): () => void {
	let unsubscribe: (() => void) | null = null;
	let stopped = false;

	getSdk()
		.then(({ auth, authModule }) => {
			if (stopped) return;

			unsubscribe = authModule.onAuthStateChanged(auth, (user) => callback(toUser(user)));
		})
		.catch((error) => {
			console.warn('Не удалось запустить Firebase', error);

			if (!stopped) callback(null);
		});

	return () => {
		stopped = true;
		unsubscribe?.();
	};
}

/** Входит по email и паролю. */
export async function signInWithEmail(email: string, password: string): Promise<void> {
	const { auth, authModule } = await getSdk();
	await withTimeout(authModule.signInWithEmailAndPassword(auth, email, password));
}

/** Создаёт аккаунт по email и паролю; после успеха пользователь уже вошёл. */
export async function signUpWithEmail(email: string, password: string): Promise<void> {
	const { auth, authModule } = await getSdk();
	await withTimeout(authModule.createUserWithEmailAndPassword(auth, email, password));
}

/** Завершает сессию. */
export async function signOutCloud(): Promise<void> {
	const { auth, authModule } = await getSdk();
	await authModule.signOut(auth);
}

/** Записывает копию в `users/{uid}`, полностью заменяя прежний документ. */
export async function writeBackupDocument(uid: string, data: Record<string, unknown>): Promise<void> {
	const { db, firestoreModule: fs } = await getSdk();
	await withTimeout(fs.setDoc(fs.doc(db, 'users', uid), { ...data, savedAt: fs.serverTimestamp() }));
}

/** Читает копию с сервера; возвращает `null`, если документа нет. */
export async function readBackupDocument(uid: string): Promise<IBackupRecord | null> {
	const { db, firestoreModule: fs } = await getSdk();
	const snapshot = await withTimeout(fs.getDocFromServer(fs.doc(db, 'users', uid)));

	if (!snapshot.exists()) return null;

	const { savedAt, ...data } = snapshot.data();

	return { savedAt: savedAt instanceof fs.Timestamp ? savedAt.toDate() : null, data };
}
