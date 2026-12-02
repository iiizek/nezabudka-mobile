import { findOrphanedNoteIds, formatDuration, MAX_VOICE_NOTE_MS } from './voice-note.utils';

describe('formatDuration', () => {
	it('показывает 0 мс как «0:00»', () => {
		expect(formatDuration(0)).toBe('0:00');
	});

	it('отбрасывает доли секунды', () => {
		expect(formatDuration(12_400)).toBe('0:12');
	});

	it('показывает предел как «1:00»', () => {
		expect(formatDuration(MAX_VOICE_NOTE_MS)).toBe('1:00');
	});

	it('не уходит в минус', () => {
		expect(formatDuration(-5)).toBe('0:00');
	});
});

describe('findOrphanedNoteIds', () => {
	it('не считает осиротевшей заметку платежа, который есть только в архиве', () => {
		expect(findOrphanedNoteIds(['a'], [], [{ id: 'a' }])).toEqual([]);
	});

	it('находит заметку платежа, которого нет ни в одном списке', () => {
		expect(findOrphanedNoteIds(['a', 'b'], [{ id: 'a' }], [])).toEqual(['b']);
	});

	it('возвращает пустой список при пустых данных', () => {
		expect(findOrphanedNoteIds([], [], [])).toEqual([]);
	});
});
