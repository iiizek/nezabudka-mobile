import type { IPaymentSnapshot, Payment } from '@/entities/payment';

import {
	buildBackupText,
	buildExportFileName,
	buildPaymentsCsv,
	isSnapshotEmpty,
	parseBackupText,
} from './data-files.utils';

const rent: Payment = {
	id: 'p1',
	name: 'Аренда',
	amount: 24.9,
	currency: 'RUB',
	due: '2026-12-01',
	repeat: 'month',
	remindDays: 3,
	note: '',
};

const archivedPayment: Payment = {
	...rent,
	id: 'p2',
	name: 'Домен',
	repeat: 'once',
	note: 'Договор 12; "без" пени\nвторая строка',
};

const snapshot: IPaymentSnapshot = {
	payments: [rent],
	archived: [archivedPayment],
	history: [
		{ id: 'h1', paymentId: 'p2', paidOn: '2026-11-20', amount: 24.9, currency: 'RUB', previousDue: '2026-11-25' },
	],
};

describe('buildPaymentsCsv', () => {
	it('начинает файл с BOM и заголовка, затем активные и архивные платежи', () => {
		const lines = buildPaymentsCsv({ ...snapshot, archived: [{ ...archivedPayment, note: 'x' }] }).split('\r\n');

		expect(lines[0]).toBe('﻿name;amount;currency;due;repeat;remindDays;note;status');
		expect(lines[1]).toBe('Аренда;24.9;RUB;2026-12-01;month;3;;active');
		expect(lines[2]).toBe('Домен;24.9;RUB;2026-12-01;once;3;x;archived');
		expect(lines[3]).toBe('');
	});

	it('берёт в кавычки поле с точкой с запятой, кавычкой и переводом строки', () => {
		const csv = buildPaymentsCsv({ payments: [], archived: [archivedPayment], history: [] });

		expect(csv).toContain(';"Договор 12; ""без"" пени\nвторая строка";archived');
	});
});

describe('buildBackupText и parseBackupText', () => {
	it('возвращает те же данные после сборки и разбора', () => {
		expect(parseBackupText(buildBackupText(snapshot))).toEqual(snapshot);
	});

	it('читает файл с меткой порядка байтов', () => {
		expect(parseBackupText('﻿' + buildBackupText(snapshot))).toEqual(snapshot);
	});

	it('отклоняет не-JSON и CSV', () => {
		expect(parseBackupText('не json')).toBeNull();
		expect(parseBackupText(buildPaymentsCsv(snapshot))).toBeNull();
	});

	it('отклоняет неверную версию и неизвестную валюту', () => {
		const document = JSON.parse(buildBackupText(snapshot));

		expect(parseBackupText(JSON.stringify({ ...document, version: 2 }))).toBeNull();
		expect(parseBackupText(JSON.stringify({ ...document, payments: [{ ...rent, currency: 'GBP' }] }))).toBeNull();
	});

	it('отклоняет повторяющиеся идентификаторы платежей', () => {
		const document = JSON.parse(buildBackupText(snapshot));

		expect(
			parseBackupText(JSON.stringify({ ...document, archived: [{ ...archivedPayment, id: 'p1' }] }))
		).toBeNull();
	});

	it('отбрасывает историю платежа, которого нет в файле', () => {
		const document = JSON.parse(buildBackupText(snapshot));
		const orphan = { ...snapshot.history[0], id: 'h2', paymentId: 'missing' };

		const parsed = parseBackupText(JSON.stringify({ ...document, history: [...document.history, orphan] }));

		expect(parsed?.history).toEqual(snapshot.history);
	});
});

describe('isSnapshotEmpty', () => {
	it('считает пустым только набор без платежей, архива и истории', () => {
		expect(isSnapshotEmpty({ payments: [], archived: [], history: [] })).toBe(true);
		expect(isSnapshotEmpty(snapshot)).toBe(false);
	});
});

describe('buildExportFileName', () => {
	beforeEach(() => jest.useFakeTimers().setSystemTime(new Date('2026-11-24T23:30:00')));
	afterEach(() => jest.useRealTimers());

	it('ставит локальную дату и расширение по типу файла', () => {
		expect(buildExportFileName('backup', new Date())).toBe('nezabudka-backup-2026-11-24.json');
		expect(buildExportFileName('payments', new Date())).toBe('nezabudka-payments-2026-11-24.csv');
	});
});
