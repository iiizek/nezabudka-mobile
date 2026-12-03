import { useRef, useState } from 'react';

/** Запускает операции по одной: пока идёт `operation`, повторные нажатия не действуют. */
export function useOperation<Kind extends string>() {
	const running = useRef(false);
	const [operation, setOperation] = useState<Kind | null>(null);

	async function run(kind: Kind, action: () => Promise<void>) {
		// Состояние обновится только после отрисовки, поэтому быстрое второе нажатие ловит ref.
		if (running.current) return;

		running.current = true;
		setOperation(kind);

		try {
			await action();
		} finally {
			running.current = false;
			setOperation(null);
		}
	}

	return { operation, run };
}
