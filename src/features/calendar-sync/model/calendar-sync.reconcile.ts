import { type Payment, usePaymentStore } from '@/entities/payment';
import { deleteEvent, isCalendarAvailable, updateEvent } from '@/shared/api/calendar.api';
import { formatMoney } from '@/shared/i18n';

import { buildEventDetails, type EventChange, getEventSignature, planEventChanges } from '../lib/calendar-sync.utils';
import { enqueueCalendarTask } from './calendar-sync.queue';
import { useCalendarSyncStore, waitForCalendarSyncHydration } from './calendar-sync.store';

// Удаления, которые не удались: платежа уже нет в списках, поэтому сравнение состояний их не повторит.
const failedRemovals = new Set<string>();

async function applyChange(change: EventChange, next: Payment[]) {
	const store = useCalendarSyncStore.getState();
	const link = store.events[change.paymentId];

	if (!link) return;

	if (change.kind === 'remove') {
		await deleteEvent(link.eventId);
		store.unlinkEvent(change.paymentId);

		return;
	}

	const payment = next.find((item) => item.id === change.paymentId);

	if (!payment) return;

	const result = await updateEvent(link.eventId, buildEventDetails(payment, formatMoney));

	if (result === 'missing') store.unlinkEvent(change.paymentId);
	else store.linkEvent(change.paymentId, { eventId: link.eventId, signature: getEventSignature(payment) });
}

async function reconcile(prev: Payment[], next: Payment[]) {
	if (!isCalendarAvailable()) return;

	const { events } = useCalendarSyncStore.getState();
	const changes = planEventChanges(prev, next, events);

	for (const paymentId of failedRemovals) {
		const planned = changes.some((change) => change.paymentId === paymentId);

		if (!planned && events[paymentId] && !next.some((payment) => payment.id === paymentId)) {
			changes.push({ kind: 'remove', paymentId });
		}
	}

	for (const change of changes) {
		try {
			await applyChange(change, next);
			failedRemovals.delete(change.paymentId);
		} catch (error) {
			// Нет доступа или ошибка календаря: связь остаётся, следующий проход повторит попытку.
			console.warn('Не удалось обновить событие календаря', error);

			if (change.kind === 'remove') failedRemovals.add(change.paymentId);
		}
	}
}

let stopWatching: (() => void) | null = null;
let startToken = 0;

/** Подписывается на платежи и держит события в календаре в согласии с ними; повторный вызов ничего не делает. */
export function startCalendarSync() {
	if (stopWatching) return;

	startToken += 1;
	const token = startToken;
	stopWatching = () => undefined;

	void waitForCalendarSyncHydration().then(() => {
		if (token !== startToken) return;

		let prev = usePaymentStore.getState().payments;
		void enqueueCalendarTask(() => reconcile([], prev));

		const unsubscribe = usePaymentStore.subscribe((state) => {
			const before = prev;

			if (state.payments === before) return;

			prev = state.payments;
			void enqueueCalendarTask(() => reconcile(before, state.payments));
		});

		stopWatching = unsubscribe;
	});
}

/** Снимает подписку на платежи; нужна тестам, приложение её не вызывает. */
export function stopCalendarSync() {
	startToken += 1;
	stopWatching?.();
	stopWatching = null;
	failedRemovals.clear();
}
