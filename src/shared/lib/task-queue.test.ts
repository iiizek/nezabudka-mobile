import { createTaskQueue } from './task-queue';

it('выполняет задачи по одной, и ошибка первой не мешает второй', async () => {
	const enqueue = createTaskQueue();
	const log: string[] = [];

	const first = enqueue(async () => {
		log.push('первая началась');
		await Promise.resolve();
		log.push('первая закончилась');

		throw new Error('сбой');
	});

	const second = enqueue(async () => {
		log.push('вторая началась');

		return 'готово';
	});

	await expect(first).rejects.toThrow('сбой');
	expect(await second).toBe('готово');
	expect(log).toEqual(['первая началась', 'первая закончилась', 'вторая началась']);
});
