import type { SQLiteDatabase } from 'expo-sqlite';

import type { ICbrRates } from '@/shared/api/rates.api';

interface IRateRow {
	code: string;
	value: number;
	previous: number;
	rate_date: string;
}

/** Читает сохранённые курсы; `null` значит, что их ещё не сохраняли. */
export async function loadRates(db: SQLiteDatabase): Promise<ICbrRates | null> {
	const rows = await db.getAllAsync<IRateRow>('SELECT code, value, previous, rate_date FROM cbr_rates');
	const usd = rows.find((row) => row.code === 'USD');
	const eur = rows.find((row) => row.code === 'EUR');

	if (!usd || !eur) return null;

	return {
		date: usd.rate_date,
		USD: { value: usd.value, previous: usd.previous },
		EUR: { value: eur.value, previous: eur.previous },
	};
}

/** Сохраняет курсы одним запросом: отдельная транзакция столкнулась бы с записью платежей в ту же базу. */
export async function saveRates(db: SQLiteDatabase, { date, USD, EUR }: ICbrRates) {
	await db.runAsync(
		'INSERT OR REPLACE INTO cbr_rates (code, value, previous, rate_date) VALUES (?, ?, ?, ?), (?, ?, ?, ?)',
		['USD', USD.value, USD.previous, date, 'EUR', EUR.value, EUR.previous, date]
	);
}
