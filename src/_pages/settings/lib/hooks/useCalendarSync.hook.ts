import { useState } from 'react';
import { Alert } from 'react-native';

import { addAllEvents, loadCalendars, removeAllEvents, useCalendarSyncStore } from '@/features/calendar-sync';
import type { IWritableCalendar } from '@/shared/api/calendar.api';
import { i18n } from '@/shared/i18n';
import { confirmAction } from '@/shared/lib/confirm-action';
import { useOperation } from '@/shared/lib/useOperation.hook';

interface ICalendarList {
	calendars: IWritableCalendar[];
	selectedId: string | null;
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

function showError(error: unknown) {
	console.warn('Операция с календарём не удалась', error);
	Alert.alert(i18n.t('calendar.errorTitle'), i18n.t('calendar.errorMessage'));
}

/** Выполняет действия острова «Google Календарь» и сообщает, чем они закончились. */
export function useCalendarSync() {
	const { operation, run } = useOperation<'add' | 'remove' | 'calendars'>();
	const [list, setList] = useState<ICalendarList | null>(null);

	const addAll = () =>
		run('add', async () => {
			const result = await addAllEvents();

			switch (result.kind) {
				case 'denied':
					return showDenied();
				case 'noCalendars':
					return showNoCalendars();
				case 'empty':
					return Alert.alert(i18n.t('calendar.emptyTitle'), i18n.t('calendar.emptyMessage'));
				case 'allLinked':
					return Alert.alert(i18n.t('calendar.allLinkedTitle'), i18n.t('calendar.allLinkedMessage'));
				case 'added':
					if (result.failed > 0) return showPartial(result.added, result.failed);

					return Alert.alert(
						i18n.t('calendar.addedTitle'),
						i18n.t('calendar.addedMessage', { count: result.added })
					);
			}
		}).catch(showError);

	const removeAll = () =>
		run('remove', async () => {
			const count = Object.keys(useCalendarSyncStore.getState().events).length;

			if (count === 0) {
				return Alert.alert(i18n.t('calendar.noEventsTitle'), i18n.t('calendar.noEventsMessage'));
			}

			const confirmed = await confirmAction({
				title: i18n.t('calendar.removeConfirmTitle'),
				message: i18n.t('calendar.removeConfirmMessage', { count }),
				action: i18n.t('calendar.remove'),
			});

			if (!confirmed) return;

			const result = await removeAllEvents();

			if (result.kind === 'denied') return showDenied();

			if (result.failed > 0) return showPartial(result.removed, result.failed);

			Alert.alert(i18n.t('calendar.removedTitle'), i18n.t('calendar.removedMessage', { count: result.removed }));
		}).catch(showError);

	const openList = () =>
		run('calendars', async () => {
			const result = await loadCalendars();

			if (result.kind === 'denied') showDenied();
			else if (result.calendars.length === 0) showNoCalendars();
			else setList(result);
		}).catch(showError);

	const selectCalendar = ({ id, title }: IWritableCalendar) => {
		useCalendarSyncStore.getState().setCalendar(id, title);
		setList(null);
	};

	return { operation, list, addAll, removeAll, openList, closeList: () => setList(null), selectCalendar };
}
