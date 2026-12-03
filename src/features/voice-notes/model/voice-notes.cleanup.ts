import { usePaymentStore } from '@/entities/payment';

import { removeVoiceNote } from './voice-notes.actions';
import { useVoiceNotesStore } from './voice-notes.store';

/** Удаляет заметку, когда её платежа не остаётся ни в списке, ни в архиве; возвращает функцию остановки. */
export function startVoiceNotesCleanup() {
	return usePaymentStore.subscribe(({ payments, archived }) => {
		const keptIds = new Set([...payments, ...archived].map((payment) => payment.id));

		for (const paymentId of Object.keys(useVoiceNotesStore.getState().notes)) {
			if (!keptIds.has(paymentId)) removeVoiceNote(paymentId);
		}
	});
}
