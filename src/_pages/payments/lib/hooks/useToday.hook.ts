import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

/** Возвращает текущий день; обновляет его при возвращении в приложение и по `refresh`. */
export function useToday() {
	const [today, setToday] = useState(() => new Date());
	const refresh = () => setToday(new Date());

	useEffect(() => {
		// Приложение может пролежать открытым до завтра, и тогда сроки и суммы уже другие.
		const subscription = AppState.addEventListener('change', (state) => {
			if (state === 'active') setToday(new Date());
		});

		return () => subscription.remove();
	}, []);

	return { today, refresh };
}
