/** Создаёт очередь: задачи выполняются строго по одной, ошибка одной не мешает следующим. */
export function createTaskQueue() {
	let last: Promise<unknown> = Promise.resolve();

	return function enqueue<T>(task: () => Promise<T>): Promise<T> {
		const result = last.then(task);
		last = result.catch(() => undefined);

		return result;
	};
}
