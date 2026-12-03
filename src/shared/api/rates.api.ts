const CBR_URL = 'https://www.cbr-xml-daily.ru/daily_json.js';
const REQUEST_TIMEOUT_MS = 10_000;

/** Курс одной единицы валюты в рублях и его предыдущее значение. */
export interface ICbrRate {
	value: number;
	previous: number;
}

/** Курсы доллара и евро на одну дату `ГГГГ-ММ-ДД`. */
export interface ICbrRates {
	date: string;
	USD: ICbrRate;
	EUR: ICbrRate;
}

function toPositive(raw: unknown): number {
	if (typeof raw !== 'number' || !Number.isFinite(raw) || raw <= 0) {
		throw new Error('Некорректное число в ответе ЦБ');
	}

	return raw;
}

function parseRate(valute: unknown, code: string): ICbrRate {
	if (typeof valute !== 'object' || valute === null || !(code in valute)) {
		throw new Error(`В ответе ЦБ нет валюты ${code}`);
	}

	const item = (valute as Record<string, { Value?: unknown; Previous?: unknown; Nominal?: unknown }>)[code];
	const nominal = toPositive(item?.Nominal);

	return { value: toPositive(item?.Value) / nominal, previous: toPositive(item?.Previous) / nominal };
}

/** Разбирает ответ cbr-xml-daily.ru в курсы доллара и евро за одну единицу; неполный или неверный ответ отклоняет. */
export function parseCbrRates(json: unknown): ICbrRates {
	if (typeof json !== 'object' || json === null) throw new Error('Пустой ответ ЦБ');

	const { Date: rawDate, Valute: valute } = json as { Date?: unknown; Valute?: unknown };
	const date = typeof rawDate === 'string' ? rawDate.slice(0, 10) : '';

	if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('В ответе ЦБ нет даты курса');

	return { date, USD: parseRate(valute, 'USD'), EUR: parseRate(valute, 'EUR') };
}

/** Запрашивает курсы ЦБ и обрывает запрос, если ответ не пришёл за 10 секунд. */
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
