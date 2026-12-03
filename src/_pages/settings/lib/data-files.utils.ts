import { buildBackupDocument, parseBackupDocument } from '@/features/cloud-backup';
import { type IPaymentSnapshot, type Payment, toDayString } from '@/entities/payment';

// Метка порядка байтов: без неё Excel неверно читает кириллицу.
const BOM = '\uFEFF';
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

/** Собирает таблицу CSV: активные платежи, затем архивные. */
export function buildPaymentsCsv(snapshot: IPaymentSnapshot): string {
	const rows = [
		CSV_HEADER,
		...snapshot.payments.map((payment) => toCsvRow(payment, 'active')),
		...snapshot.archived.map((payment) => toCsvRow(payment, 'archived')),
	];

	const lines = rows.map((row) => row.map(escapeCsvField).join(CSV_SEPARATOR));

	return `${BOM}${lines.join('\r\n')}\r\n`;
}

/** Собирает текст файла резервной копии. */
export function buildBackupText(snapshot: IPaymentSnapshot): string {
	return JSON.stringify(buildBackupDocument(snapshot), null, 2);
}

/** Строит имя файла вида `nezabudka-backup-2026-11-24.json`. */
export function buildExportFileName(kind: 'payments' | 'backup', date: Date): string {
	return `nezabudka-${kind}-${toDayString(date)}.${kind === 'payments' ? 'csv' : 'json'}`;
}

/** Разбирает файл резервной копии; `null` значит, что файл не подходит. */
export function parseBackupText(text: string): IPaymentSnapshot | null {
	try {
		return parseBackupDocument(JSON.parse(text.replace(BOM, '')));
	} catch {
		return null;
	}
}
