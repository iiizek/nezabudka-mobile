import { Platform } from 'react-native';
import { isRunningInExpoGo } from 'expo';
import {
	ExpoCalendar,
	ExpoCalendarEvent,
	getCalendarPermissions,
	getCalendars,
	requestCalendarPermissions,
} from 'expo-calendar';

export interface IWritableCalendar {
	id: string;
	title: string;
	accountName: string;
	isPrimary: boolean;
	/** Календарь хранится только на телефоне и не синхронизируется с аккаунтом. */
	isLocalAccount: boolean;
}

export interface ICalendarEventDetails {
	title: string;
	notes: string;
	startDate: Date;
	endDate: Date;
	allDay: true;
	timeZone: 'UTC';
	/** Когда напомнить: минуты от начала события, отрицательные — до него. */
	alarms: { relativeOffset: number }[];
}

/** Сообщает, работает ли календарь: в вебе его нет, а в Expo Go вместо него заглушка. */
export function isCalendarAvailable(): boolean {
	return Platform.OS !== 'web' && !isRunningInExpoGo();
}

/** Просит доступ к календарю; если он уже выдан, окно не показывается. */
export async function requestCalendarAccess(): Promise<boolean> {
	return (await requestCalendarPermissions()).granted;
}

/** Возвращает календари телефона, в которые можно писать. */
export async function listWritableCalendars(): Promise<IWritableCalendar[]> {
	const calendars = await getCalendars();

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

/** Создаёт событие и возвращает его идентификатор. */
export async function createEvent(calendarId: string, details: ICalendarEventDetails): Promise<string> {
	const calendar = await ExpoCalendar.get(calendarId);
	const event = await calendar.createEvent(details);

	return event.id;
}

async function findEvent(eventId: string): Promise<ExpoCalendarEvent | null> {
	try {
		return await ExpoCalendarEvent.get(eventId);
	} catch (error) {
		// Ошибка одинакова для удалённого события и для отсутствия доступа, их различает разрешение.
		if ((await getCalendarPermissions()).granted) return null;

		throw error;
	}
}

/** Обновляет событие; `missing` значит, что его уже нет в календаре. */
export async function updateEvent(eventId: string, details: ICalendarEventDetails): Promise<'ok' | 'missing'> {
	const event = await findEvent(eventId);

	if (!event) return 'missing';

	await event.update(details);

	return 'ok';
}

/** Удаляет событие, если оно ещё есть в календаре. */
export async function deleteEvent(eventId: string) {
	const event = await findEvent(eventId);
	await event?.delete();
}
