import { SegmentedControl, type ISegmentOption } from '@/shared/ui/segmented-control';

import type { PaymentFilter } from '../lib/payments.utils';

interface IPaymentsFilterProps {
	value: PaymentFilter;
	onChange: (value: PaymentFilter) => void;
	counts: Record<PaymentFilter, number>;
}

const LABELS: Record<PaymentFilter, string> = { all: 'Все', soon: 'Скоро', overdue: 'Просрочено' };
const ORDER: PaymentFilter[] = ['all', 'soon', 'overdue'];

/** Фильтр «Все / Скоро / Просрочено» с числом платежей в подписи каждого варианта. */
export function PaymentsFilter({ value, onChange, counts }: IPaymentsFilterProps) {
	const options: ISegmentOption<PaymentFilter>[] = ORDER.map((filter) => ({
		value: filter,
		label: `${LABELS[filter]} ${counts[filter]}`,
		accessibilityLabel: `${LABELS[filter]}, платежей: ${counts[filter]}`,
	}));

	return <SegmentedControl label='Фильтр платежей' options={options} value={value} onChange={onChange} />;
}
