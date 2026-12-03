import type { IPaymentSnapshot, Payment } from '@/entities/payment';
import { i18n } from '@/shared/i18n';

import { buildBackupDocument, formatBackupInfo, getBackupInfo, parseBackupDocument } from './backup.utils';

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

const vpn: Payment = { ...rent, id: 'p2', name: 'VPN', amount: 9.99, currency: 'USD', repeat: 'year', remindDays: 0 };
const once: Payment = { ...rent, id: 'p3', name: 'Домен', currency: 'EUR', repeat: 'once', remindDays: 7, note: '' };

const snapshot: IPaymentSnapshot = {
	payments: [rent, vpn],
	archived: [once],
	history: [
		{
			id: 'h1',
			paymentId: 'p1',
			paidOn: '2026-11-01',
			amount: 45000.5,
			currency: 'RUB',
			previousDue: '2026-11-01',
		},
		{ id: 'h2', paymentId: 'p3', paidOn: '2026-10-15', amount: 100, currency: 'EUR', previousDue: '2026-10-15' },
	],
};

function raw(overrides: Record<string, unknown> = {}) {
	return { ...buildBackupDocument(snapshot), ...overrides };
}

describe('buildBackupDocument и parseBackupDocument', () => {
	it('возвращает те же данные после круга «собрать и разобрать»', () => {
		expect(parseBackupDocument(buildBackupDocument(snapshot))).toEqual(snapshot);
	});

	it('принимает пустую копию', () => {
		const empty = { payments: [], archived: [], history: [] };

		expect(parseBackupDocument(buildBackupDocument(empty))).toEqual(empty);
	});

	it('отклоняет неизвестную валюту', () => {
		expect(parseBackupDocument(raw({ payments: [{ ...rent, currency: 'GBP' }] }))).toBeNull();
	});

	it('отклоняет неизвестный повтор и напоминание', () => {
		expect(parseBackupDocument(raw({ payments: [{ ...rent, repeat: 'day' }] }))).toBeNull();
		expect(parseBackupDocument(raw({ payments: [{ ...rent, remindDays: 2 }] }))).toBeNull();
	});

	it('отклоняет пустое название и сумму не больше нуля', () => {
		expect(parseBackupDocument(raw({ payments: [{ ...rent, name: '  ' }] }))).toBeNull();
		expect(parseBackupDocument(raw({ payments: [{ ...rent, amount: 0 }] }))).toBeNull();
		expect(parseBackupDocument(raw({ payments: [{ ...rent, amount: -5 }] }))).toBeNull();
	});

	it('отклоняет повторяющиеся идентификаторы среди платежей и архива', () => {
		expect(parseBackupDocument(raw({ payments: [rent, { ...vpn, id: 'p1' }] }))).toBeNull();
		expect(parseBackupDocument(raw({ archived: [{ ...once, id: 'p1' }] }))).toBeNull();
	});

	it('отклоняет копию без обязательного поля, другой версии или с неверным типом', () => {
		const withoutHistory = { ...raw(), history: undefined };

		expect(parseBackupDocument(withoutHistory)).toBeNull();
		expect(parseBackupDocument(raw({ version: 2 }))).toBeNull();
		expect(parseBackupDocument(raw({ payments: [{ ...rent, due: 'завтра' }] }))).toBeNull();
		expect(parseBackupDocument(null)).toBeNull();
	});

	it('отбрасывает историю платежа, которого нет в копии', () => {
		const orphan = {
			id: 'h9',
			paymentId: 'gone',
			paidOn: '2026-11-01',
			amount: 1,
			currency: 'RUB',
			previousDue: '2026-11-01',
		};

		const result = parseBackupDocument(raw({ history: [...snapshot.history, orphan] }));

		expect(result?.history).toEqual(snapshot.history);
		expect(result?.payments).toEqual(snapshot.payments);
	});
});

describe('сведения о копии', () => {
	it('считает активные платежи и не считает архив', () => {
		const savedAt = new Date(2026, 10, 24, 14, 32);

		expect(getBackupInfo(savedAt, buildBackupDocument(snapshot))).toEqual({ savedAt, paymentCount: 2 });
		expect(getBackupInfo(null, {})).toEqual({ savedAt: null, paymentCount: 0 });
	});

	it('склоняет слово «платёж»', () => {
		expect(formatBackupInfo({ savedAt: null, paymentCount: 0 })).toBe('0 платежей');
		expect(formatBackupInfo({ savedAt: null, paymentCount: 2 })).toBe('2 платежа');
		expect(formatBackupInfo({ savedAt: null, paymentCount: 21 })).toBe('21 платёж');
		expect(formatBackupInfo({ savedAt: null, paymentCount: 12 })).toBe('12 платежей');
	});

	it('показывает сведения о копии по-английски', async () => {
		await i18n.changeLanguage('en');

		expect(formatBackupInfo({ savedAt: null, paymentCount: 1 })).toBe('1 payment');
		expect(formatBackupInfo({ savedAt: null, paymentCount: 5 })).toBe('5 payments');

		expect(formatBackupInfo({ savedAt: new Date(2026, 10, 24, 14, 32), paymentCount: 2 })).toMatch(
			/^Nov 24, 2026.*2.payments$/
		);

		await i18n.changeLanguage('ru');
	});

	it('показывает дату, время и число платежей', () => {
		const text = formatBackupInfo({ savedAt: new Date(2026, 10, 24, 14, 32), paymentCount: 6 });

		expect(text).toContain('14:32');
		expect(text).toContain('2026');
		expect(text.endsWith('· 6 платежей')).toBe(true);
	});

	it('показывает только число платежей без даты', () => {
		expect(formatBackupInfo({ savedAt: null, paymentCount: 1 })).toBe('1 платёж');
	});
});
