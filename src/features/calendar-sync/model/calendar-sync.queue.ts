let tail: Promise<unknown> = Promise.resolve();

/** Выполняет задачи с календарём строго по очереди, чтобы они не работали с одними событиями одновременно. */
export function enqueueCalendarTask<T>(task: () => Promise<T>): Promise<T> {
	const run = tail.then(task, task);
	tail = run.catch(() => undefined);

	return run;
}
