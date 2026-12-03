import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApps, initializeApp } from 'firebase/app';
import * as firebaseAuth from 'firebase/auth';
import { doc, getDocFromServer, getFirestore, serverTimestamp, setDoc, Timestamp } from 'firebase/firestore';

const OPERATION_TIMEOUT_MS = 15_000;

const config = {
	apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
	authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
	projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
	appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

// Функция есть только в сборке Firebase для React Native, а типы пакета описывают сборку для веба.
const { getReactNativePersistence } = firebaseAuth as unknown as {
	getReactNativePersistence: (storage: typeof AsyncStorage) => firebaseAuth.Persistence;
};

export interface ICloudUser {
	uid: string;
	email: string;
}

export interface IBackupRecord {
	savedAt: Date | null;
	data: Record<string, unknown>;
}

/** Ошибка облака с кодом в стиле Firebase, например `cloud/timeout`. */
export class CloudError extends Error {
	constructor(readonly code: string) {
		super(code);
	}
}

/** Сообщает, заданы ли в `.env` все ключи Firebase. */
export function isCloudConfigured(): boolean {
	return Object.values(config).every((value) => value?.trim());
}

function connect() {
	if (!isCloudConfigured()) throw new CloudError('cloud/not-configured');

	if (getApps().length > 0) return { auth: firebaseAuth.getAuth(), db: getFirestore() };

	const app = initializeApp(config);

	// В вебе Firebase сам хранит вход в браузере, а на телефоне ему нужно передать хранилище.
	const auth =
		Platform.OS === 'web'
			? firebaseAuth.getAuth(app)
			: firebaseAuth.initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });

	return { auth, db: getFirestore(app) };
}

/** Отклоняет запрос ошибкой `cloud/timeout`, если он не завершился за 15 секунд: без сети Firestore ждёт бесконечно. */
export function withTimeout<T>(request: Promise<T>): Promise<T> {
	let timer: ReturnType<typeof setTimeout>;

	const timeout = new Promise<never>((_, reject) => {
		timer = setTimeout(() => reject(new CloudError('cloud/timeout')), OPERATION_TIMEOUT_MS);
	});

	return Promise.race([request, timeout]).finally(() => clearTimeout(timer));
}

/** Сообщает о текущем пользователе и каждом его изменении; возвращает функцию отписки. */
export function watchCloudUser(onChange: (user: ICloudUser | null) => void): () => void {
	return firebaseAuth.onAuthStateChanged(connect().auth, (user) =>
		onChange(user && { uid: user.uid, email: user.email ?? '' })
	);
}

export async function signInWithEmail(email: string, password: string) {
	await withTimeout(firebaseAuth.signInWithEmailAndPassword(connect().auth, email, password));
}

/** Создаёт аккаунт; после успеха пользователь уже вошёл. */
export async function signUpWithEmail(email: string, password: string) {
	await withTimeout(firebaseAuth.createUserWithEmailAndPassword(connect().auth, email, password));
}

export async function signOutCloud() {
	await firebaseAuth.signOut(connect().auth);
}

/** Записывает копию в `users/{uid}` вместо прежней. */
export async function writeBackupDocument(uid: string, data: Record<string, unknown>) {
	await withTimeout(setDoc(doc(connect().db, 'users', uid), { ...data, savedAt: serverTimestamp() }));
}

/** Читает копию с сервера; `null` значит, что её ещё нет. */
export async function readBackupDocument(uid: string): Promise<IBackupRecord | null> {
	const snapshot = await withTimeout(getDocFromServer(doc(connect().db, 'users', uid)));

	if (!snapshot.exists()) return null;

	const { savedAt, ...data } = snapshot.data();

	return { savedAt: savedAt instanceof Timestamp ? savedAt.toDate() : null, data };
}
