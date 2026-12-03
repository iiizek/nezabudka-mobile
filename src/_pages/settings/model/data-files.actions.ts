import { getPaymentSnapshot, type IPaymentSnapshot, isSnapshotEmpty, usePaymentStore } from '@/entities/payment';
import { pickTextFile, shareTextFile } from '@/shared/api/files.api';

import { buildBackupText, buildExportFileName, buildPaymentsCsv, parseBackupText } from '../lib/data-files.utils';

export type ExportResult = 'shared' | 'empty' | 'error';

type ImportResult = 'imported' | 'cancelled' | 'invalid' | 'unreadable';

async function exportFile(
	kind: 'payments' | 'backup',
	build: (snapshot: IPaymentSnapshot) => string,
	mimeType: string
): Promise<ExportResult> {
	const snapshot = getPaymentSnapshot();

	if (isSnapshotEmpty(snapshot)) return 'empty';

	try {
		await shareTextFile(buildExportFileName(kind, new Date()), build(snapshot), mimeType);

		return 'shared';
	} catch (error) {
		console.warn('Не удалось передать файл', error);

		return 'error';
	}
}

/** Выгружает платежи таблицей CSV через окно «Поделиться». */
export function exportPaymentsCsv() {
	return exportFile('payments', buildPaymentsCsv, 'text/csv');
}

/** Выгружает резервную копию в JSON через окно «Поделиться». */
export function exportBackup() {
	return exportFile('backup', buildBackupText, 'application/json');
}

/** Заменяет платежи на телефоне данными из файла копии после подтверждения. */
export async function importBackup(confirmReplace: (paymentCount: number) => Promise<boolean>): Promise<ImportResult> {
	let text: string | null;

	try {
		text = await pickTextFile();
	} catch (error) {
		console.warn('Не удалось прочитать файл', error);

		return 'unreadable';
	}

	if (text === null) return 'cancelled';

	const snapshot = parseBackupText(text);

	if (!snapshot) return 'invalid';

	if (!(await confirmReplace(snapshot.payments.length))) return 'cancelled';

	usePaymentStore.getState().restoreSnapshot(snapshot);

	return 'imported';
}
