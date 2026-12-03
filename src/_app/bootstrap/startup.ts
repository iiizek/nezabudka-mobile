import { startCalendarSync, useCalendarSyncStore } from '@/features/calendar-sync';
import { startPaymentNotifications } from '@/features/payment-notifications';
import { startReceiptPhotosCleanup, useReceiptPhotosStore } from '@/features/receipt-photos';
import { startVoiceNotesCleanup, useVoiceNotesStore } from '@/features/voice-notes';
import { initPaymentStorage } from '@/entities/payment';
import { useSettingsStore } from '@/entities/settings';
import { waitForHydration } from '@/shared/lib/persist.utils';

/** Читает всё сохранённое на телефоне; `false` значит, что платежи прочитать не удалось. */
export async function loadSavedData(): Promise<boolean> {
	const [paymentsLoaded] = await Promise.all([
		initPaymentStorage(),
		waitForHydration(useSettingsStore),
		waitForHydration(useCalendarSyncStore),
		waitForHydration(useReceiptPhotosStore),
		waitForHydration(useVoiceNotesStore),
	]);

	return paymentsLoaded;
}

/** Запускает всё, что реагирует на изменения платежей; возвращает функцию остановки. */
export function startPaymentWatchers() {
	const stops = [
		startCalendarSync(),
		startPaymentNotifications(),
		startReceiptPhotosCleanup(),
		startVoiceNotesCleanup(),
	];

	return () => stops.forEach((stop) => stop?.());
}
