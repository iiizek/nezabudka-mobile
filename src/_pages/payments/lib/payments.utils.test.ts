import { formatPaymentCount } from './payments.utils';

describe('formatPaymentCount', () => {
	it.each([
		[1, '1 платёж'],
		[2, '2 платежа'],
		[5, '5 платежей'],
		[11, '11 платежей'],
		[21, '21 платёж'],
		[0, '0 платежей'],
	])('подписывает %d как %s', (count, expected) => {
		expect(formatPaymentCount(count)).toBe(expected);
	});
});
