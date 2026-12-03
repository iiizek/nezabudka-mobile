import type { IPaymentSnapshot, Payment } from '@/entities/payment';

import { buildBackupText, buildPaymentsCsv, parseBackupText } from './data-files.utils';

jest.mock('@/shared/api/firebase.api', () => ({ isCloudConfigured: () => false }));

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

const domain: Payment = { ...rent, id: 'p2', name: 'Домен', repeat: 'once' };

describe('таблица CSV', () => {
	it('содержит заголовок, активные платежи и затем архивные', () => {
		const csv = buildPaymentsCsv({ payments: [rent], archived: [domain], history: [] });

		expect(csv.split('\r\n')).toEqual([
			'﻿name;amount;currency;due;repeat;remindDays;note;status',
			'Аренда;24.9;RUB;2026-12-01;month;3;;active',
			'Домен;24.9;RUB;2026-12-01;once;3;;archived',
			'',
		]);
	});

	it('берёт в кавычки текст с точкой с запятой, кавычками и переносом строки', () => {
		const note = 'Договор 12; "без" пени\nвторая строка';

		const csv = buildPaymentsCsv({ payments: [{ ...rent, note }], archived: [], history: [] });

		expect(csv).toContain(';"Договор 12; ""без"" пени\nвторая строка";active');
	});
});

describe('файл копии', () => {
	it('читается обратно, даже если редактор добавил в начало невидимую метку BOM', () => {
		const snapshot: IPaymentSnapshot = {
			payments: [rent],
			archived: [domain],
			history: [
				{
					id: 'h1',
					paymentId: 'p2',
					paidOn: '2026-11-20',
					amount: 24.9,
					currency: 'RUB',
					previousDue: '2026-11-25',
				},
			],
		};

		expect(parseBackupText(`﻿${buildBackupText(snapshot)}`)).toEqual(snapshot);
	});
});
