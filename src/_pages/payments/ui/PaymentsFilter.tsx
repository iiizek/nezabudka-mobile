import { useTranslation } from '@/shared/i18n';
import { type ISegmentOption, SegmentedControl } from '@/shared/ui/segmented-control';

import type { PaymentFilter } from '../lib/payments.utils';

interface IPaymentsFilterProps {
	value: PaymentFilter;
	onChange: (value: PaymentFilter) => void;
	counts: Record<PaymentFilter, number>;
}

const LABEL_KEYS: Record<PaymentFilter, string> = {
	all: 'payments.filterAll',
	soon: 'payments.filterSoon',
	overdue: 'payments.filterOverdue',
};

const ORDER: PaymentFilter[] = ['all', 'soon', 'overdue'];

/** Фильтр «Все / Скоро / Просрочено» с числом платежей в подписи каждого варианта. */
export function PaymentsFilter({ value, onChange, counts }: IPaymentsFilterProps) {
	const { t } = useTranslation();

	const options: ISegmentOption<PaymentFilter>[] = ORDER.map((filter) => ({
		value: filter,
		label: `${t(LABEL_KEYS[filter])} ${counts[filter]}`,
		accessibilityLabel: t('payments.filterA11y', { label: t(LABEL_KEYS[filter]), total: counts[filter] }),
	}));

	return <SegmentedControl label={t('payments.filterLabel')} options={options} value={value} onChange={onChange} />;
}
