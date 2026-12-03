import { paymentFormSchema } from './paymentForm.schema';

const valid = {
	name: 'Аренда',
	amount: '1500',
	currency: 'RUB',
	due: new Date(2026, 10, 24),
	repeat: 'month',
	remindDays: 3,
	note: '',
};

function errorsFor(overrides: Record<string, unknown>) {
	const result = paymentFormSchema.safeParse({ ...valid, ...overrides });

	return result.success ? {} : result.error.flatten().fieldErrors;
}

describe('paymentFormSchema', () => {
	it('пропускает верные значения и возвращает сумму числом', () => {
		const result = paymentFormSchema.parse(valid);

		expect(result.amount).toBe(1500);
		expect(typeof result.amount).toBe('number');
	});

	it('убирает пробелы по краям названия', () => {
		expect(paymentFormSchema.parse({ ...valid, name: '  Аренда  ' }).name).toBe('Аренда');
	});

	it.each(['', '   '])('требует название: %j', (name) => {
		expect(errorsFor({ name }).name).toEqual(['errors.nameRequired']);
	});

	it.each(['', '   '])('требует сумму: %j', (amount) => {
		expect(errorsFor({ amount }).amount).toEqual(['errors.amountRequired']);
	});

	it.each(['0', '-5', 'abc', '0,001', '1,2,3'])('отклоняет сумму %j', (amount) => {
		expect(errorsFor({ amount }).amount).toEqual(['errors.amountPositive']);
	});

	it.each([
		['1500,50', 1500.5],
		['1 500.5', 1500.5],
		['1 500,50', 1500.5],
		['0,01', 0.01],
		['1500.456', 1500.46],
	])('разбирает сумму %j как %d', (amount, expected) => {
		expect(paymentFormSchema.parse({ ...valid, amount }).amount).toBe(expected);
	});

	it('показывает обе ошибки сразу', () => {
		const errors = errorsFor({ name: '', amount: '' });

		expect(errors.name).toBeDefined();
		expect(errors.amount).toBeDefined();
	});
});
