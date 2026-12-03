import { openDatabase } from '@/shared/db/database';

import { loadPaymentSnapshot, type PaymentDatabase, savePaymentSnapshot } from '../api/payment.repository';
import type { IPaymentSnapshot } from '../lib/payment.rows.utils';
import { usePaymentStore } from './payment.store';

function pickSnapshot(): IPaymentSnapshot {
	const { payments, archived, history } = usePaymentStore.getState();

	return { payments, archived, history };
}

/** Создаёт хранилище: чтение базы при запуске и запись снимка после каждого изменения стора. */
export function createPaymentStorage(open: () => Promise<PaymentDatabase>) {
	let started: Promise<void> | null = null;
	let unsubscribe: (() => void) | null = null;

	async function run() {
		let db: PaymentDatabase;

		try {
			db = await open();
			usePaymentStore.setState(await loadPaymentSnapshot(db));
		} catch (error) {
			// Без чтения запись выключена, иначе пустой стор затёр бы сохранённые данные.
			console.warn('Не удалось прочитать базу платежей, работаем в памяти', error);

			return;
		}

		let pending: IPaymentSnapshot | null = null;
		let writing = false;

		async function flush() {
			if (writing) return;

			writing = true;

			while (pending) {
				const snapshot = pending;
				pending = null;

				try {
					await savePaymentSnapshot(db, snapshot);
				} catch (error) {
					console.warn('Не удалось записать платежи в базу', error);
				}
			}

			writing = false;
		}

		unsubscribe = usePaymentStore.subscribe((state, prev) => {
			if (
				state.payments === prev.payments &&
				state.archived === prev.archived &&
				state.history === prev.history
			) {
				return;
			}

			pending = pickSnapshot();
			void flush();
		});
	}

	return {
		/** Запускает чтение и запись один раз; повторный вызов возвращает тот же промис. */
		init: () => (started ??= run()),

		/** Отключает запись; нужен тестам, в приложении не вызывается. */
		dispose: () => {
			unsubscribe?.();
			unsubscribe = null;
			started = null;
		},
	};
}

const paymentStorage = createPaymentStorage(openDatabase);

/** Читает платежи из базы в стор и включает запись изменений; вызывается один раз при запуске. */
export const initPaymentStorage = paymentStorage.init;
