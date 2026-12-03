import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';

import { type IRatesResult, resolveRates } from '../../model/rates.loader';

/** Запрашивает курсы ЦБ при каждом открытии вкладки и по `refresh`; второй запрос поверх первого не начинает. */
export function useRates() {
	const [result, setResult] = useState<IRatesResult | null>(null);
	const [loading, setLoading] = useState(false);
	const busy = useRef(false);

	const refresh = useCallback(async () => {
		if (busy.current) return;

		busy.current = true;
		setLoading(true);
		setResult(await resolveRates());
		setLoading(false);
		busy.current = false;
	}, []);

	useFocusEffect(
		useCallback(() => {
			void refresh();
		}, [refresh])
	);

	return { result, loading, refresh };
}
