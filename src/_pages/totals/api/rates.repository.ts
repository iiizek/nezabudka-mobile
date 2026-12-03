import type { SQLiteDatabase } from 'expo-sqlite';

import type { ICbrRate, ICbrRates } from '@/shared/api/rates.api';

export type RatesDatabase = Pick<SQLiteDatabase, 'getAllAsync' | 'runAsync' | 'withTransactionAsync'>;

interface IRateRow {
	code: string;
	value: number;
	previous: number;
	rate_date: string;
}

function isPositive(value: unknown): value is number {
	return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

function pickRate(rows: IRateRow[], code: string): { rate: ICbrRate; date: string } | null {
	const row = rows.find((item) => item.code === code);

	if (!row || !isPositive(row.value) || !isPositive(row.previous) || !/^\d{4}-\d{2}-\d{2}$/.test(row.rate_date)) {
		return null;
	}

	return { rate: { value: row.value, previous: row.previous }, date: row.rate_date };
}

/** Читает сохранённые курсы; если нет доллара или евро либо строка неверна, возвращает `null`. */
export async function loadRates(db: RatesDatabase): Promise<ICbrRates | null> {
	const rows = await db.getAllAsync<IRateRow>('SELECT code, value, previous, rate_date FROM cbr_rates');
	const usd = pickRate(rows, 'USD');
	const eur = pickRate(rows, 'EUR');

	if (!usd || !eur) return null;

	return { date: usd.date, USD: usd.rate, EUR: eur.rate };
}

/** Заменяет сохранённые курсы доллара и евро новыми в одной транзакции. */
export async function saveRates(db: RatesDatabase, rates: ICbrRates) {
	await db.withTransactionAsync(async () => {
		for (const code of ['USD', 'EUR'] as const) {
			await db.runAsync(
				'INSERT OR REPLACE INTO cbr_rates (code, value, previous, rate_date) VALUES (?, ?, ?, ?)',
				code,
				rates[code].value,
				rates[code].previous,
				rates.date
			);
		}
	});
}
