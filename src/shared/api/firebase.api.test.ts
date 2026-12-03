import { withTimeout } from './firebase.api';

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

it('прерывает запрос к облаку, который не ответил за 15 секунд', async () => {
	const request = expect(withTimeout(new Promise(() => {}))).rejects.toMatchObject({ code: 'cloud/timeout' });

	jest.advanceTimersByTime(15_000);

	await request;
});
