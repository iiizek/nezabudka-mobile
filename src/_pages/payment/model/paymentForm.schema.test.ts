import { type PaymentFormInput, paymentFormSchema } from './paymentForm.schema';

const valid: PaymentFormInput = {
	name: 'Аренда',
	amount: '1500',
	currency: 'RUB',
	due: new Date(2026, 10, 24),
	repeat: 'month',
	remindDays: 3,
	note: '',
};

function getErrors(changes: Partial<PaymentFormInput>) {
	return paymentFormSchema.safeParse({ ...valid, ...changes }).error?.flatten().fieldErrors;
}

describe('форма платежа', () => {
	it('требует название и сумму', () => {
		expect(getErrors({ name: '   ', amount: '   ' })).toEqual({
			name: ['errors.nameRequired'],
			amount: ['errors.amountRequired'],
		});
	});

	it('убирает пробелы вокруг названия', () => {
		expect(paymentFormSchema.parse({ ...valid, name: '  Аренда  ' }).name).toBe('Аренда');
	});

	it.each([
		['1 500,50', 1500.5],
		['1500.456', 1500.46],
	])('понимает сумму «%s» как %d', (amount, expected) => {
		expect(paymentFormSchema.parse({ ...valid, amount }).amount).toBe(expected);
	});

	it.each(['0', '0,001', 'abc'])('отклоняет сумму «%s»', (amount) => {
		expect(getErrors({ amount })).toEqual({ amount: ['errors.amountPositive'] });
	});
});
