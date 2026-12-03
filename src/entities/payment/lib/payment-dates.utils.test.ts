import { parseDay, shiftDueByPeriod, toDayString } from './payment-dates.utils';

describe('день платежа', () => {
	it('читается как полночь по времени телефона', () => {
		expect(parseDay('2026-11-24')).toEqual(new Date(2026, 10, 24, 0, 0));
	});

	it('не меняется от времени суток', () => {
		expect(toDayString(new Date(2026, 10, 24, 0, 0))).toBe('2026-11-24');
		expect(toDayString(new Date(2026, 10, 24, 23, 59))).toBe('2026-11-24');
	});
});

describe('следующий срок', () => {
	it.each([
		['2026-12-15', 'month', '2027-01-15'],
		['2027-01-31', 'month', '2027-02-28'],
		['2028-01-31', 'month', '2028-02-29'],
		['2028-02-29', 'year', '2029-02-28'],
		['2026-12-28', 'week', '2027-01-04'],
		['2026-11-22', 'once', '2026-11-22'],
	] as const)('после %s с повтором «%s» наступает %s', (due, repeat, expected) => {
		expect(shiftDueByPeriod(due, repeat)).toBe(expected);
	});
});
