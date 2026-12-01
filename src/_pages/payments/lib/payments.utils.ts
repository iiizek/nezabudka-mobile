/** Подписывает число платежей с нужной формой слова: 1 платёж, 2 платежа, 5 платежей. */
export function formatPaymentCount(count: number): string {
	const lastTwo = count % 100;
	const last = count % 10;

	if (lastTwo >= 11 && lastTwo <= 14) return `${count} платежей`;
	if (last === 1) return `${count} платёж`;
	if (last >= 2 && last <= 4) return `${count} платежа`;
	return `${count} платежей`;
}
