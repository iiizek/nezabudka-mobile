import { fetchCbrRates, type ICbrRates } from '@/shared/api/rates.api';
import { openDatabase } from '@/shared/db/database';

import { loadRates, saveRates } from '../api/rates.repository';

export interface IRatesResult {
	rates: ICbrRates | null;
	source: 'network' | 'cache' | 'none';
}

async function saveToCache(rates: ICbrRates) {
	try {
		await saveRates(await openDatabase(), rates);
	} catch (error) {
		console.warn('Не удалось сохранить курсы ЦБ', error);
	}
}

async function loadFromCache(): Promise<ICbrRates | null> {
	try {
		return await loadRates(await openDatabase());
	} catch (error) {
		console.warn('Не удалось прочитать сохранённые курсы ЦБ', error);

		return null;
	}
}

/** Получает курсы из сети и сохраняет их, а без сети берёт сохранённые. */
export async function resolveRates(): Promise<IRatesResult> {
	try {
		const rates = await fetchCbrRates();
		await saveToCache(rates);

		return { rates, source: 'network' };
	} catch (error) {
		console.warn('Не удалось получить курсы ЦБ', error);
	}

	const cached = await loadFromCache();

	return { rates: cached, source: cached ? 'cache' : 'none' };
}
