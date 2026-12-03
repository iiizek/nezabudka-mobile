import { useCallback, useEffect, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';

import { fetchCbrRates, type ICbrRates } from '@/shared/api/rates.api';
import { openDatabase } from '@/shared/db/database';

import { loadRates, saveRates } from '../../api/rates.repository';
import { type IRatesResult, resolveRates } from '../../model/rates.loader';

const deps = {
	fetchRates: fetchCbrRates,
	readCache: async () => loadRates(await openDatabase()),
	writeCache: async (rates: ICbrRates) => saveRates(await openDatabase(), rates),
};

/** Запрашивает курсы ЦБ при получении фокуса вкладкой и по `refresh`; пока запрос идёт, второй не запускается. */
export function useRates() {
	const [result, setResult] = useState<IRatesResult | null>(null);
	const [loading, setLoading] = useState(false);
	const busy = useRef(false);
	const alive = useRef(true);

	useEffect(() => {
		alive.current = true;

		return () => {
			alive.current = false;
		};
	}, []);

	const refresh = useCallback(async () => {
		if (busy.current) return;

		busy.current = true;
		setLoading(true);

		try {
			const next = await resolveRates(deps);

			if (alive.current) setResult(next);
		} finally {
			busy.current = false;

			if (alive.current) setLoading(false);
		}
	}, []);

	useFocusEffect(
		useCallback(() => {
			void refresh();
		}, [refresh])
	);

	return { result, loading, refresh };
}
