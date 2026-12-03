import {
	deleteEvent,
	type ICalendarEventDetails,
	isCalendarAvailable,
	listWritableCalendars,
	updateEvent,
} from './calendar.api';

const mockGetEvent = jest.fn();
const mockGetPermissions = jest.fn();

jest.mock('expo', () => ({ isRunningInExpoGo: jest.fn(() => false) }));

jest.mock('expo-calendar', () => ({
	getCalendarPermissions: (...args: unknown[]) => mockGetPermissions(...args),
	requestCalendarPermissions: jest.fn(),
	getCalendars: jest.fn(async () => [
		{ id: 'a', title: 'Google', allowsModifications: true, isPrimary: true, source: { name: 'a@gmail.com' } },
		{ id: 'b', title: 'Праздники', allowsModifications: false, source: { name: 'a@gmail.com' } },
		{ id: 'c', title: 'Телефон', allowsModifications: true, source: { name: 'Phone', isLocalAccount: true } },
	]),
	ExpoCalendarEvent: { get: (...args: unknown[]) => mockGetEvent(...args) },
}));

const details = {
	title: 'Аренда',
	notes: '',
	startDate: new Date(0),
	endDate: new Date(0),
	allDay: true,
	timeZone: 'UTC',
	alarms: [],
} satisfies ICalendarEventDetails;

beforeEach(() => {
	mockGetEvent.mockReset();
	mockGetPermissions.mockReset();
	mockGetPermissions.mockResolvedValue({ granted: true });
});

describe('calendar.api', () => {
	it('считает календарь доступным вне Expo Go', () => {
		expect(isCalendarAvailable()).toBe(true);
	});

	it('возвращает только календари, доступные для записи', async () => {
		expect(await listWritableCalendars()).toEqual([
			{ id: 'a', title: 'Google', accountName: 'a@gmail.com', isPrimary: true, isLocalAccount: false },
			{ id: 'c', title: 'Телефон', accountName: 'Phone', isPrimary: false, isLocalAccount: true },
		]);
	});

	it('обновляет найденное событие', async () => {
		const update = jest.fn();
		mockGetEvent.mockResolvedValue({ update });

		expect(await updateEvent('e1', details)).toBe('ok');
		expect(update).toHaveBeenCalledWith(details);
	});

	it('считает событие отсутствующим, если чтение бросило при выданном доступе', async () => {
		mockGetEvent.mockRejectedValue(new Error('not found'));

		expect(await updateEvent('e1', details)).toBe('missing');
		await expect(deleteEvent('e1')).resolves.toBeUndefined();
	});

	it('пробрасывает ошибку чтения, если доступа нет', async () => {
		mockGetEvent.mockRejectedValue(new Error('permission'));
		mockGetPermissions.mockResolvedValue({ granted: false });

		await expect(deleteEvent('e1')).rejects.toThrow('permission');
	});
});
