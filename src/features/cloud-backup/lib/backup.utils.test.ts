import type { IPaymentSnapshot, Payment } from '@/entities/payment';

import { buildBackupDocument, formatBackupInfo, parseBackupDocument } from './backup.utils';

const rent: Payment = {
	id: 'p1',
	name: 'Аренда',
	amount: 45000.5,
	currency: 'RUB',
	due: '2026-12-01',
	repeat: 'month',
	remindDays: 3,
	note: 'Договор 12',
};

const domain: Payment = { ...rent, id: 'p2', name: 'Домен', currency: 'EUR', repeat: 'once', remindDays: 0 };

const snapshot: IPaymentSnapshot = {
	payments: [rent],
	archived: [domain],
	history: [
		{
			id: 'h1',
			paymentId: 'p2',
			paidOn: '2026-10-15',
			amount: 100,
			currency: 'EUR',
			previousDue: '2026-10-15',
		},
	],
};

describe('копия данных', () => {
	it('восстанавливает те же платежи, архив и историю', () => {
		expect(parseBackupDocument(buildBackupDocument(snapshot))).toEqual(snapshot);
	});

	it.each([
		['другая версия', { version: 2 }],
		['неизвестная валюта', { payments: [{ ...rent, currency: 'GBP' }] }],
		['неизвестное напоминание', { payments: [{ ...rent, remindDays: 2 }] }],
		['пустое название', { payments: [{ ...rent, name: '  ' }] }],
		['нулевая сумма', { payments: [{ ...rent, amount: 0 }] }],
		['срок не дата', { payments: [{ ...rent, due: 'завтра' }] }],
		['один идентификатор у двух платежей', { archived: [{ ...domain, id: rent.id }] }],
	])('не подходит, если в ней %s', (_problem, changes) => {
		expect(parseBackupDocument({ ...buildBackupDocument(snapshot), ...changes })).toBeNull();
	});

	it('теряет историю платежа, которого в ней нет', () => {
		const document = buildBackupDocument({ ...snapshot, archived: [] });

		expect(parseBackupDocument(document)).toEqual({ payments: [rent], archived: [], history: [] });
	});
});

describe('описание копии', () => {
	it('показывает время сохранения и число платежей', () => {
		const savedAt = new Date(2026, 10, 24, 14, 32);

		expect(formatBackupInfo({ savedAt, paymentCount: 6 }).replace(/\s/g, ' ')).toMatch(/14:32 · 6 платежей$/);
		expect(formatBackupInfo({ savedAt: null, paymentCount: 1 }).replace(/\s/g, ' ')).toBe('1 платёж');
	});
});
