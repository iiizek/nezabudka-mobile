import { type IPaymentSnapshot, usePaymentStore } from '@/entities/payment';
import { pickTextFile, shareTextFile } from '@/shared/api/files.api';

import {
	buildBackupText,
	buildExportFileName,
	buildPaymentsCsv,
	isSnapshotEmpty,
	parseBackupText,
} from '../lib/data-files.utils';

export type ExportResult = { kind: 'shared' | 'empty' | 'error' };

export type ImportResult =
	{ kind: 'imported'; paymentCount: number } | { kind: 'cancelled' | 'invalid' | 'unreadable' };

function getSnapshot(): IPaymentSnapshot {
	const { payments, archived, history } = usePaymentStore.getState();

	return { payments, archived, history };
}

async function exportFile(
	kind: 'payments' | 'backup',
	build: (snapshot: IPaymentSnapshot) => string,
	mimeType: string
): Promise<ExportResult> {
	const snapshot = getSnapshot();

	if (isSnapshotEmpty(snapshot)) return { kind: 'empty' };

	try {
		await shareTextFile(buildExportFileName(kind, new Date()), build(snapshot), mimeType);

		return { kind: 'shared' };
	} catch {
		return { kind: 'error' };
	}
}

/** Передаёт таблицу CSV со всеми платежами в окно «Поделиться»; без данных файл не создаёт. */
export function exportPaymentsCsv(): Promise<ExportResult> {
	return exportFile('payments', buildPaymentsCsv, 'text/csv');
}

/** Передаёт резервную копию JSON в окно «Поделиться»; без данных файл не создаёт. */
export function exportBackup(): Promise<ExportResult> {
	return exportFile('backup', buildBackupText, 'application/json');
}

/** Читает файл копии, проверяет его, спрашивает подтверждение и заменяет данные на телефоне. */
export async function importBackup(confirmReplace: (paymentCount: number) => Promise<boolean>): Promise<ImportResult> {
	let text: string | null;

	try {
		text = await pickTextFile();
	} catch {
		return { kind: 'unreadable' };
	}

	if (text === null) return { kind: 'cancelled' };

	const snapshot = parseBackupText(text);

	if (!snapshot) return { kind: 'invalid' };

	const paymentCount = snapshot.payments.length;

	if (!(await confirmReplace(paymentCount))) return { kind: 'cancelled' };

	usePaymentStore.getState().restoreSnapshot(snapshot);

	return { kind: 'imported', paymentCount };
}
