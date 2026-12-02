import { i18n } from '@/shared/i18n';

import type { Payment } from '../model/payment.types';
import { toDayString } from './payment-dates.utils';

function shiftDays(today: Date, offset: number) {
	return toDayString(new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset));
}

/** Создаёт шесть демонстрационных платежей по макету; сроки отсчитываются от `today`. */
export function createDemoPayments(today: Date): Payment[] {
	return [
		{
			id: 'demo-rent',
			name: i18n.t('demo.rent'),
			amount: 85000,
			currency: 'RUB',
			due: shiftDays(today, -2),
			repeat: 'month',
			remindDays: 3,
			note: i18n.t('demo.rentNote'),
		},
		{
			id: 'demo-server',
			name: i18n.t('demo.server'),
			amount: 24.9,
			currency: 'EUR',
			due: shiftDays(today, 3),
			repeat: 'month',
			remindDays: 3,
			note: '',
		},
		{
			id: 'demo-net',
			name: i18n.t('demo.net'),
			amount: 900,
			currency: 'RUB',
			due: shiftDays(today, 4),
			repeat: 'month',
			remindDays: 1,
			note: i18n.t('demo.netNote'),
		},
		{
			id: 'demo-music',
			name: i18n.t('demo.music'),
			amount: 299,
			currency: 'RUB',
			due: shiftDays(today, 8),
			repeat: 'month',
			remindDays: 0,
			note: '',
		},
		{
			id: 'demo-domain',
			name: i18n.t('demo.domain'),
			amount: 15,
			currency: 'USD',
			due: shiftDays(today, 9),
			repeat: 'year',
			remindDays: 7,
			note: '',
		},
		{
			id: 'demo-insurance',
			name: i18n.t('demo.insurance'),
			amount: 18400,
			currency: 'RUB',
			due: shiftDays(today, 21),
			repeat: 'once',
			remindDays: 7,
			note: i18n.t('demo.insuranceNote'),
		},
	];
}
