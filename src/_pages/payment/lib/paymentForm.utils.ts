/** Разбирает сумму вроде «1 500,50» и округляет до копеек; `null` значит, что это не число. */
export function parseAmount(input: string): number | null {
	const normalized = input.replace(/\s/g, '').replace(',', '.');

	if (!/^\d+(\.\d+)?$/.test(normalized)) return null;

	return Math.round(Number(normalized) * 100) / 100;
}
