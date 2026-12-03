/** Разбирает введённую сумму: пробелы убираются, запятая считается точкой, результат округляется до копеек; нечисловой ввод даёт null. */
export function parseAmount(input: string): number | null {
	const normalized = input.replace(/\s/g, '').replace(',', '.');

	if (!/^\d+(\.\d+)?$/.test(normalized)) return null;

	return Math.round(Number(normalized) * 100) / 100;
}
