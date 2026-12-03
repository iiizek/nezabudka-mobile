import type { ICbrRates } from '@/shared/api/rates.api';

export type RatesSource = 'network' | 'cache' | 'none';

export interface IRatesResult {
	rates: ICbrRates | null;
	source: RatesSource;
}

export interface IRatesLoaderDeps {
	fetchRates: () => Promise<ICbrRates>;
	readCache: () => Promise<ICbrRates | null>;
	writeCache: (rates: ICbrRates) => Promise<void>;
}

/** Получает курсы по сети и сохраняет их; при сбое сети берёт сохранённые, при их отсутствии возвращает `none`. */
export async function resolveRates({ fetchRates, readCache, writeCache }: IRatesLoaderDeps): Promise<IRatesResult> {
	try {
		const rates = await fetchRates();

		try {
			await writeCache(rates);
		} catch (error) {
			console.warn('Не удалось сохранить курсы ЦБ', error);
		}

		return { rates, source: 'network' };
	} catch (error) {
		console.warn('Не удалось получить курсы ЦБ', error);
	}

	try {
		const cached = await readCache();

		if (cached) return { rates: cached, source: 'cache' };
	} catch (error) {
		console.warn('Не удалось прочитать сохранённые курсы ЦБ', error);
	}

	return { rates: null, source: 'none' };
}
