import { toDayString, type IPaymentSnapshot, type Payment } from '@/entities/payment';
import { buildBackupDocument, parseBackupDocument } from '@/features/cloud-backup';

const CSV_BOM = '﻿';
const CSV_SEPARATOR = ';';
const CSV_HEADER = ['name', 'amount', 'currency', 'due', 'repeat', 'remindDays', 'note', 'status'];

function escapeCsvField(value: string): string {
	return /[;"\r\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value;
}

function toCsvRow(payment: Payment, status: 'active' | 'archived'): string[] {
	return [
		payment.name,
		String(payment.amount),
		payment.currency,
		payment.due,
		payment.repeat,
		String(payment.remindDays),
		payment.note,
		status,
	];
}

/** Собирает таблицу CSV с активными платежами, затем архивными; заголовки не зависят от языка. */
export function buildPaymentsCsv(snapshot: IPaymentSnapshot): string {
	const rows = [
		CSV_HEADER,
		...snapshot.payments.map((payment) => toCsvRow(payment, 'active')),
		...snapshot.archived.map((payment) => toCsvRow(payment, 'archived')),
	];

	return CSV_BOM + rows.map((row) => row.map(escapeCsvField).join(CSV_SEPARATOR)).join('\r\n') + '\r\n';
}

/** Собирает текст файла резервной копии в формате версии 1. */
export function buildBackupText(snapshot: IPaymentSnapshot): string {
	return JSON.stringify(buildBackupDocument(snapshot), null, 2);
}

/** Возвращает `true`, если нет ни платежей, ни архива, ни истории. */
export function isSnapshotEmpty(snapshot: IPaymentSnapshot): boolean {
	return snapshot.payments.length + snapshot.archived.length + snapshot.history.length === 0;
}

/** Строит имя файла экспорта с локальной датой, например `nezabudka-backup-2026-11-24.json`. */
export function buildExportFileName(kind: 'payments' | 'backup', date: Date): string {
	return `nezabudka-${kind}-${toDayString(date)}.${kind === 'payments' ? 'csv' : 'json'}`;
}

/** Разбирает текст файла резервной копии; непригодный файл возвращает как `null`. */
export function parseBackupText(text: string): IPaymentSnapshot | null {
	try {
		return parseBackupDocument(JSON.parse(text.replace(/^﻿/, '')));
	} catch {
		return null;
	}
}
