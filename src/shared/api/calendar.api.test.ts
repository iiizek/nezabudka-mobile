import { ExpoCalendarEvent, getCalendarPermissions } from 'expo-calendar';

import { deleteEvent, type ICalendarEventDetails, updateEvent } from './calendar.api';

jest.mock('expo-calendar', () => ({ ExpoCalendarEvent: { get: jest.fn() }, getCalendarPermissions: jest.fn() }));

const mockGetEvent = jest.mocked(ExpoCalendarEvent.get);
const mockPermissions = jest.mocked(getCalendarPermissions);

const details: ICalendarEventDetails = {
	title: 'Аренда',
	notes: '',
	startDate: new Date('2026-12-22T00:00:00Z'),
	endDate: new Date('2026-12-23T00:00:00Z'),
	allDay: true,
	timeZone: 'UTC',
	alarms: [],
};

describe('событие, которое не удалось прочитать', () => {
	beforeEach(() => mockGetEvent.mockRejectedValue(new Error('не прочитать')));

	it('считается удалённым, если доступ к календарю есть', async () => {
		mockPermissions.mockResolvedValue({ granted: true } as Awaited<ReturnType<typeof getCalendarPermissions>>);

		expect(await updateEvent('e1', details)).toBe('missing');
		await expect(deleteEvent('e1')).resolves.toBeUndefined();
	});

	it('даёт ошибку, если доступ к календарю отозвали', async () => {
		mockPermissions.mockResolvedValue({ granted: false } as Awaited<ReturnType<typeof getCalendarPermissions>>);

		await expect(updateEvent('e1', details)).rejects.toThrow('не прочитать');
		await expect(deleteEvent('e1')).rejects.toThrow('не прочитать');
	});
});
