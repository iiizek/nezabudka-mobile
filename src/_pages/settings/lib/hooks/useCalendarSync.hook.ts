import { useRef, useState } from 'react';
import { Alert } from 'react-native';

import {
	addAllEvents,
	chooseCalendar,
	loadCalendars,
	removeAllEvents,
	useCalendarSyncStore,
} from '@/features/calendar-sync';
import type { IWritableCalendar } from '@/shared/api/calendar.api';
import { i18n } from '@/shared/i18n';

export type CalendarOperation = 'add' | 'remove' | 'calendars';

interface ICalendarList {
	calendars: IWritableCalendar[];
	selectedId: string | null;
}

function confirmRemove(count: number): Promise<boolean> {
	return new Promise((resolve) => {
		Alert.alert(
			i18n.t('calendar.removeConfirmTitle'),
			i18n.t('calendar.removeConfirmMessage', { count }),
			[
				{ text: i18n.t('common.cancel'), style: 'cancel', onPress: () => resolve(false) },
				{ text: i18n.t('calendar.remove'), style: 'destructive', onPress: () => resolve(true) },
			],
			{ cancelable: true, onDismiss: () => resolve(false) }
		);
	});
}

function showDenied() {
	Alert.alert(i18n.t('calendar.deniedTitle'), i18n.t('calendar.deniedMessage'));
}

function showNoCalendars() {
	Alert.alert(i18n.t('calendar.noCalendarsTitle'), i18n.t('calendar.noCalendarsMessage'));
}

function showPartial(done: number, failed: number) {
	Alert.alert(i18n.t('calendar.partialTitle'), i18n.t('calendar.partialMessage', { done, failed }));
}

/** Запускает операции острова «Google Календарь» с окнами подтверждения и итоговыми сообщениями. */
export function useCalendarSync() {
	const running = useRef(false);
	const [operation, setOperation] = useState<CalendarOperation | null>(null);
	const [list, setList] = useState<ICalendarList | null>(null);

	async function run(kind: CalendarOperation, action: () => Promise<void>) {
		// Состояние обновляется после рендера, поэтому второе нажатие ловит флаг в ref.
		if (running.current) return;

		running.current = true;
		setOperation(kind);

		try {
			await action();
		} catch (error) {
			console.warn('Операция с календарём не удалась', error);
			Alert.alert(i18n.t('calendar.errorTitle'), i18n.t('calendar.errorMessage'));
		} finally {
			running.current = false;
			setOperation(null);
		}
	}

	const addAll = () =>
		run('add', async () => {
			const result = await addAllEvents();

			if (result.kind === 'denied') {
				showDenied();
			} else if (result.kind === 'noCalendars') {
				showNoCalendars();
			} else if (result.kind === 'empty') {
				Alert.alert(i18n.t('calendar.emptyTitle'), i18n.t('calendar.emptyMessage'));
			} else if (result.kind === 'allLinked') {
				Alert.alert(i18n.t('calendar.allLinkedTitle'), i18n.t('calendar.allLinkedMessage'));
			} else if (result.kind === 'added' && result.failed > 0) {
				showPartial(result.added, result.failed);
			} else if (result.kind === 'added') {
				Alert.alert(i18n.t('calendar.addedTitle'), i18n.t('calendar.addedMessage', { count: result.added }));
			}
		});

	const removeAll = () =>
		run('remove', async () => {
			const count = Object.keys(useCalendarSyncStore.getState().events).length;

			if (count === 0) {
				Alert.alert(i18n.t('calendar.noEventsTitle'), i18n.t('calendar.noEventsMessage'));

				return;
			}

			if (!(await confirmRemove(count))) return;

			const result = await removeAllEvents();

			if (result.kind === 'denied') {
				showDenied();
			} else if (result.kind === 'removed' && result.failed > 0) {
				showPartial(result.removed, result.failed);
			} else if (result.kind === 'removed') {
				Alert.alert(
					i18n.t('calendar.removedTitle'),
					i18n.t('calendar.removedMessage', { count: result.removed })
				);
			}
		});

	/** Раскрывает список календарей для записи или скрывает его, если он уже открыт. */
	const toggleList = () => {
		if (list) {
			setList(null);

			return;
		}

		void run('calendars', async () => {
			const result = await loadCalendars();

			if (result.kind === 'denied') showDenied();
			else if (result.kind === 'ok' && result.calendars.length === 0) showNoCalendars();
			else if (result.kind === 'ok') setList({ calendars: result.calendars, selectedId: result.selectedId });
		});
	};

	const selectCalendar = (calendar: IWritableCalendar) => {
		chooseCalendar(calendar);
		setList(null);
	};

	return { operation, list, addAll, removeAll, toggleList, selectCalendar };
}
