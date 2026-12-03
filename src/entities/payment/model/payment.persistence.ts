import { openDatabase } from '@/shared/db/database';
import { createTaskQueue } from '@/shared/lib/task-queue';

import { loadPaymentSnapshot, savePaymentSnapshot } from '../api/payment.repository';
import { getPaymentSnapshot, usePaymentStore } from './payment.store';

// Два сохранения сразу открыли бы вложенную транзакцию, поэтому они идут по очереди.
const enqueueSave = createTaskQueue();

let loading: Promise<boolean> | null = null;

async function load(): Promise<boolean> {
	try {
		const db = await openDatabase();
		usePaymentStore.setState(await loadPaymentSnapshot(db));

		usePaymentStore.subscribe(() => {
			const snapshot = getPaymentSnapshot();

			enqueueSave(() => savePaymentSnapshot(db, snapshot)).catch((error) =>
				console.warn('Не удалось записать платежи в базу', error)
			);
		});

		return true;
	} catch (error) {
		// Сохранение остаётся выключенным, иначе пустой список затёр бы платежи в базе.
		console.warn('Не удалось прочитать платежи из базы', error);

		return false;
	}
}

/** Читает платежи из базы и включает их сохранение; `false` значит, что прочитать не удалось. */
export function initPaymentStorage(): Promise<boolean> {
	loading ??= load();

	return loading;
}
