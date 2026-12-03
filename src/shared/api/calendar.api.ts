import { Platform } from 'react-native';
import { isRunningInExpoGo } from 'expo';

type CalendarModule = typeof import('expo-calendar');

/** Календарь телефона, в который можно писать. */
export interface IWritableCalendar {
	id: string;
	title: string;
	accountName: string;
	isPrimary: boolean;
	isLocalAccount: boolean;
}

/** Поля события на весь день. */
export interface ICalendarEventDetails {
	title: string;
	notes: string;
	startDate: Date;
	endDate: Date;
	allDay: true;
	timeZone: 'UTC';
	/** Смещения напоминаний в минутах от начала события, отрицательные значения — до него. */
	alarms: { relativeOffset: number }[];
}

let calendarModule: CalendarModule | null | undefined;

// Подключение отложено и защищено: сборка без нативного модуля не должна падать при запуске.
// В Expo Go вместо модуля стоит заглушка без методов, поэтому её считаем отсутствием календаря.
function loadModule(): CalendarModule | null {
	if (calendarModule !== undefined) return calendarModule;

	try {
		if (Platform.OS === 'web' || isRunningInExpoGo()) {
			calendarModule = null;
		} else {
			// eslint-disable-next-line @typescript-eslint/no-require-imports
			calendarModule = require('expo-calendar') as CalendarModule;
		}
	} catch {
		calendarModule = null;
	}

	return calendarModule;
}

/** Сообщает, есть ли в запущенной сборке модуль календаря. */
export function isCalendarAvailable(): boolean {
	return loadModule() !== null;
}

function requireModule(): CalendarModule {
	const calendar = loadModule();

	if (!calendar) throw new Error('Модуль календаря недоступен в этой сборке');

	return calendar;
}

/** Просит доступ к календарю, если он ещё не выдан; возвращает, выдан ли он. */
export async function requestCalendarAccess(): Promise<boolean> {
	const calendar = requireModule();

	if ((await calendar.getCalendarPermissions()).granted) return true;

	return (await calendar.requestCalendarPermissions()).granted;
}

/** Возвращает календари телефона, доступные для записи. */
export async function listWritableCalendars(): Promise<IWritableCalendar[]> {
	const calendar = requireModule();
	const calendars = await calendar.getCalendars();

	return calendars
		.filter((item) => item.allowsModifications)
		.map((item) => ({
			id: item.id,
			title: item.title,
			accountName: item.source?.name ?? '',
			isPrimary: item.isPrimary === true,
			isLocalAccount: item.source?.isLocalAccount === true,
		}));
}

/** Создаёт событие в календаре и возвращает его идентификатор. */
export async function createEvent(calendarId: string, details: ICalendarEventDetails): Promise<string> {
	const calendar = requireModule();
	const target = await calendar.ExpoCalendar.get(calendarId);
	const event = await target.createEvent(details);

	return event.id;
}

// Чтение несуществующего события бросает, как и отказ в доступе; различаем их по текущему разрешению.
async function findEvent(eventId: string) {
	const calendar = requireModule();

	try {
		return await calendar.ExpoCalendarEvent.get(eventId);
	} catch (error) {
		if ((await calendar.getCalendarPermissions()).granted) return null;

		throw error;
	}
}

/** Обновляет событие; `missing`, если его уже нет в календаре. */
export async function updateEvent(eventId: string, details: ICalendarEventDetails): Promise<'ok' | 'missing'> {
	const event = await findEvent(eventId);

	if (!event) return 'missing';

	await event.update(details);

	return 'ok';
}

/** Удаляет событие; если его уже нет в календаре, ничего не делает. */
export async function deleteEvent(eventId: string): Promise<void> {
	const event = await findEvent(eventId);
	await event?.delete();
}
