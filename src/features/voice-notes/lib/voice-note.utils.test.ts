import { formatDuration } from './voice-note.utils';

it('показывает длительность минутами и целыми секундами', () => {
	expect(formatDuration(0)).toBe('0:00');
	expect(formatDuration(12_400)).toBe('0:12');
	expect(formatDuration(60_000)).toBe('1:00');
});
