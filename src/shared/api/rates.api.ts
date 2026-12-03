import { z } from 'zod';

const CBR_URL = 'https://www.cbr-xml-daily.ru/daily_json.js';
const REQUEST_TIMEOUT_MS = 10_000;

const positive = z.number().finite().positive();

// ЦБ указывает курс за `Nominal` единиц валюты, например за 100 иен.
const rateSchema = z
	.object({ Nominal: positive, Value: positive, Previous: positive })
	.transform(({ Nominal, Value, Previous }) => ({ value: Value / Nominal, previous: Previous / Nominal }));

const ratesSchema = z
	.object({
		Date: z.string().regex(/^\d{4}-\d{2}-\d{2}/),
		Valute: z.object({ USD: rateSchema, EUR: rateSchema }),
	})
	.transform(({ Date: date, Valute }) => ({ date: date.slice(0, 10), ...Valute }));

/** Курс одной единицы валюты в рублях: сегодняшний и предыдущий. */
export type ICbrRate = z.output<typeof rateSchema>;

/** Курсы доллара и евро на дату `ГГГГ-ММ-ДД`. */
export type ICbrRates = z.output<typeof ratesSchema>;

/** Проверяет ответ ЦБ и достаёт из него курсы; на неполный ответ бросает ошибку. */
export function parseCbrRates(json: unknown): ICbrRates {
	return ratesSchema.parse(json);
}

/** Запрашивает курсы ЦБ; если ответа нет 10 секунд, обрывает запрос. */
export async function fetchCbrRates(): Promise<ICbrRates> {
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

	try {
		const response = await fetch(CBR_URL, { signal: controller.signal });

		if (!response.ok) throw new Error(`ЦБ ответил кодом ${response.status}`);

		return parseCbrRates(await response.json());
	} finally {
		clearTimeout(timer);
	}
}
