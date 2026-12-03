let tail: Promise<unknown> = Promise.resolve();

/** Выполняет задачи с уведомлениями строго по очереди, чтобы пересоздания не накладывались друг на друга. */
export function enqueueNotificationTask<T>(task: () => Promise<T>): Promise<T> {
	const run = tail.then(task, task);
	tail = run.catch(() => undefined);

	return run;
}
