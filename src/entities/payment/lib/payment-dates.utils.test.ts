import { parseDay, shiftDueByPeriod, toDayString } from './payment-dates.utils';

describe('payment-dates', () => {
	it('разбирает строку в локальную полночь того же дня', () => {
		const date = parseDay('2026-11-24');

		expect([date.getFullYear(), date.getMonth(), date.getDate(), date.getHours()]).toEqual([2026, 10, 24, 0]);
	});

	it('превращает дату с временем суток в день без смещения', () => {
		expect(toDayString(new Date(2026, 10, 24, 23, 59))).toBe('2026-11-24');
		expect(toDayString(new Date(2026, 10, 24, 0, 0))).toBe('2026-11-24');
	});

	it.each(['2026-01-01', '2026-12-31', '2026-02-28', '2028-02-29', '2026-03-01', '2027-01-01'])(
		'возвращает тот же день при круговом преобразовании %s',
		(day) => {
			expect(toDayString(parseDay(day))).toBe(day);
		}
	);

	it('сохраняет день на стыке месяцев и лет', () => {
		expect(toDayString(parseDay('2026-12-31'))).toBe('2026-12-31');
		expect(toDayString(new Date(2026, 11, 31, 23, 30))).toBe('2026-12-31');
	});

	it('различает 29 февраля високосного года', () => {
		expect(parseDay('2028-02-29').getDate()).toBe(29);
		expect(parseDay('2028-02-29').getMonth()).toBe(1);
	});
});

describe('shiftDueByPeriod', () => {
	it.each([
		['2027-01-31', 'month', '2027-02-28'],
		['2028-01-31', 'month', '2028-02-29'],
		['2026-11-22', 'month', '2026-12-22'],
		['2026-12-15', 'month', '2027-01-15'],
		['2028-02-29', 'year', '2029-02-28'],
		['2026-05-10', 'year', '2027-05-10'],
		['2026-12-28', 'week', '2027-01-04'],
		['2026-11-22', 'once', '2026-11-22'],
	] as const)('сдвигает %s с повтором %s на %s', (due, repeat, expected) => {
		expect(shiftDueByPeriod(due, repeat)).toBe(expected);
	});
});
