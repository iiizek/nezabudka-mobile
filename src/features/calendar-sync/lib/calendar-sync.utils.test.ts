import type { Payment } from '@/entities/payment';
import type { IWritableCalendar } from '@/shared/api/calendar.api';

import { buildEventDetails, getEventSignature, resolveCalendar } from './calendar-sync.utils';

const rent: Payment = {
	id: 'p1',
	name: 'Аренда офиса',
	amount: 85000,
	currency: 'RUB',
	due: '2026-12-31',
	repeat: 'month',
	remindDays: 3,
	note: 'Договор 14',
};

function calendar(id: string, values: Partial<IWritableCalendar> = {}): IWritableCalendar {
	return { id, title: id, accountName: 'ivan@gmail.com', isPrimary: false, isLocalAccount: false, ...values };
}

describe('событие платежа', () => {
	it('занимает весь день срока и напоминает за три дня', () => {
		const { notes, ...details } = buildEventDetails(rent);

		expect(details).toEqual({
			title: 'Аренда офиса',
			startDate: new Date('2026-12-31T00:00:00Z'),
			endDate: new Date('2027-01-01T00:00:00Z'),
			allDay: true,
			timeZone: 'UTC',
			alarms: [{ relativeOffset: -3 * 24 * 60 }],
		});

		expect(notes.replace(/\s/g, ' ')).toBe('85 000,00 ₽ Договор 14');
	});

	it('устаревает, когда меняется любое поле, которое в него попало', () => {
		const changes: Partial<Payment>[] = [
			{ name: 'Склад' },
			{ amount: 90000 },
			{ currency: 'USD' },
			{ due: '2027-01-31' },
			{ remindDays: 7 },
			{ note: '' },
		];

		const signatures = changes.map((change) => getEventSignature({ ...rent, ...change }));

		expect(signatures).not.toContain(getEventSignature(rent));
	});
});

describe('календарь для событий', () => {
	const phone = calendar('phone', { isPrimary: true, isLocalAccount: true });
	const work = calendar('work');
	const google = calendar('google', { isPrimary: true });

	it('берётся выбранный, а если его больше нет — основной календарь аккаунта', () => {
		expect(resolveCalendar('work', [phone, work, google])).toBe(work);
		expect(resolveCalendar('deleted', [phone, work, google])).toBe(google);
	});

	it('без основного берётся первый доступный', () => {
		expect(resolveCalendar(null, [phone, work])).toBe(phone);
	});
});
