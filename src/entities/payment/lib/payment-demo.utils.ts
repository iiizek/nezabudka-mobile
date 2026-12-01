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
			name: 'Аренда офиса',
			amount: 85000,
			currency: 'RUB',
			due: shiftDays(today, -2),
			repeat: 'month',
			remindDays: 3,
			note: 'Договор № 14, без пени до 25-го',
		},
		{
			id: 'demo-server',
			name: 'Сервер VPS',
			amount: 24.9,
			currency: 'EUR',
			due: shiftDays(today, 3),
			repeat: 'month',
			remindDays: 3,
			note: '',
		},
		{
			id: 'demo-net',
			name: 'Интернет в офисе',
			amount: 900,
			currency: 'RUB',
			due: shiftDays(today, 4),
			repeat: 'month',
			remindDays: 1,
			note: 'Лицевой счёт 5521-08',
		},
		{
			id: 'demo-music',
			name: 'Музыкальная подписка',
			amount: 299,
			currency: 'RUB',
			due: shiftDays(today, 8),
			repeat: 'month',
			remindDays: 0,
			note: '',
		},
		{
			id: 'demo-domain',
			name: 'Домен nezabudka.app',
			amount: 15,
			currency: 'USD',
			due: shiftDays(today, 9),
			repeat: 'year',
			remindDays: 7,
			note: '',
		},
		{
			id: 'demo-insurance',
			name: 'Страховка автомобиля',
			amount: 18400,
			currency: 'RUB',
			due: shiftDays(today, 21),
			repeat: 'once',
			remindDays: 7,
			note: 'ОСАГО, полис до 15.12',
		},
	];
}
