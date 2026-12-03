import type { Payment } from '@/entities/payment';
import type { IWritableCalendar } from '@/shared/api/calendar.api';

import {
	buildEventDetails,
	countCalendarEvents,
	getEventSignature,
	pickDefaultCalendar,
	planEventChanges,
	resolveCalendar,
} from './calendar-sync.utils';

const rent: Payment = {
	id: 'p1',
	name: 'Аренда офиса',
	amount: 85000,
	currency: 'RUB',
	due: '2026-12-22',
	repeat: 'month',
	remindDays: 3,
	note: 'Договор 14',
};

const format = (amount: number, currency: string) => `${amount} ${currency}`;

function calendar(overrides: Partial<IWritableCalendar>): IWritableCalendar {
	return { id: 'c', title: 'Календарь', accountName: 'a', isPrimary: false, isLocalAccount: false, ...overrides };
}

describe('buildEventDetails', () => {
	it('строит событие на весь день срока с напоминанием за 3 дня', () => {
		const details = buildEventDetails(rent, format);

		expect(details).toMatchObject({ title: 'Аренда офиса', allDay: true, timeZone: 'UTC' });
		expect(details.startDate.toISOString()).toBe('2026-12-22T00:00:00.000Z');
		expect(details.endDate.toISOString()).toBe('2026-12-23T00:00:00.000Z');
		expect(details.alarms).toEqual([{ relativeOffset: -4320 }]);
	});

	it('для напоминания в день срока ставит смещение 0', () => {
		const details = buildEventDetails({ ...rent, remindDays: 0 }, format);

		expect(Math.abs(details.alarms[0].relativeOffset)).toBe(0);
	});

	it('переносит конец события через границу месяца и года', () => {
		expect(buildEventDetails({ ...rent, due: '2026-12-31' }, format).endDate.toISOString()).toBe(
			'2027-01-01T00:00:00.000Z'
		);

		expect(buildEventDetails({ ...rent, due: '2026-02-28' }, format).endDate.toISOString()).toBe(
			'2026-03-01T00:00:00.000Z'
		);
	});

	it('кладёт в заметки сумму и заметку платежа, а без заметки только сумму', () => {
		expect(buildEventDetails(rent, format).notes).toBe('85000 RUB\nДоговор 14');
		expect(buildEventDetails({ ...rent, note: '' }, format).notes).toBe('85000 RUB');
	});
});

describe('getEventSignature', () => {
	it('меняется вместе с полями события и не зависит от остальных', () => {
		expect(getEventSignature({ ...rent, due: '2027-01-22' })).not.toBe(getEventSignature(rent));
		expect(getEventSignature({ ...rent, remindDays: 7 })).not.toBe(getEventSignature(rent));
		expect(getEventSignature({ ...rent, repeat: 'year' })).toBe(getEventSignature(rent));
	});
});

describe('pickDefaultCalendar', () => {
	it('предпочитает основной календарь не локального аккаунта', () => {
		const local = calendar({ id: 'local', isPrimary: true, isLocalAccount: true });
		const google = calendar({ id: 'google', isPrimary: true });

		expect(pickDefaultCalendar([local, calendar({ id: 'other' }), google])?.id).toBe('google');
	});

	it('без основного берёт первый доступный', () => {
		expect(pickDefaultCalendar([calendar({ id: 'a' }), calendar({ id: 'b' })])?.id).toBe('a');
	});

	it('без календарей возвращает null', () => {
		expect(pickDefaultCalendar([])).toBeNull();
	});
});

describe('resolveCalendar', () => {
	const list = [calendar({ id: 'a' }), calendar({ id: 'b', isPrimary: true })];

	it('берёт сохранённый календарь, пока он есть', () => {
		expect(resolveCalendar('a', list)?.id).toBe('a');
	});

	it('заменяет пропавший календарь календарём по умолчанию', () => {
		expect(resolveCalendar('gone', list)?.id).toBe('b');
		expect(resolveCalendar(null, list)?.id).toBe('b');
	});
});

describe('planEventChanges', () => {
	const events = { p1: { eventId: 'e1', signature: getEventSignature(rent) } };

	it('ничего не делает, если платёж не менялся', () => {
		expect(planEventChanges([rent], [rent], events)).toEqual([]);
	});

	it('обновляет событие сдвинутого платежа', () => {
		const moved = { ...rent, due: '2027-01-22' };

		expect(planEventChanges([rent], [moved], events)).toEqual([{ kind: 'update', paymentId: 'p1' }]);
	});

	it('убирает событие пропавшего платежа', () => {
		expect(planEventChanges([rent], [], events)).toEqual([{ kind: 'remove', paymentId: 'p1' }]);
	});

	it('не убирает событие, если платежа не было и в прежнем списке (старт)', () => {
		expect(planEventChanges([], [], events)).toEqual([]);
	});

	it('при чтении базы обновляет только разошедшиеся события', () => {
		expect(planEventChanges([], [rent], events)).toEqual([]);

		expect(planEventChanges([], [{ ...rent, name: 'Офис' }], events)).toEqual([
			{ kind: 'update', paymentId: 'p1' },
		]);
	});

	it('без связей ничего не планирует', () => {
		expect(planEventChanges([rent], [], {})).toEqual([]);
	});
});

describe('countCalendarEvents', () => {
	it('считает только активные платежи, связи архивных не входят', () => {
		const other = { ...rent, id: 'p2' };

		const events = {
			p1: { eventId: 'e1', signature: '' },
			archived: { eventId: 'e9', signature: '' },
		};

		expect(countCalendarEvents([rent, other], events)).toEqual({ linked: 1, total: 2 });
	});
});
