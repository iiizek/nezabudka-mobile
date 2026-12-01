import { resolveScheme } from './theme-mode.utils';

describe('resolveScheme', () => {
	it('режим «Светлая» не зависит от системной схемы', () => {
		expect(resolveScheme('light', 'dark')).toBe('light');
		expect(resolveScheme('light', 'light')).toBe('light');
		expect(resolveScheme('light', null)).toBe('light');
	});

	it('режим «Тёмная» не зависит от системной схемы', () => {
		expect(resolveScheme('dark', 'light')).toBe('dark');
		expect(resolveScheme('dark', 'dark')).toBe('dark');
		expect(resolveScheme('dark', null)).toBe('dark');
	});

	it('«Авто» следует системной схеме', () => {
		expect(resolveScheme('auto', 'dark')).toBe('dark');
		expect(resolveScheme('auto', 'light')).toBe('light');
	});

	it('«Авто» без системной схемы даёт светлую', () => {
		expect(resolveScheme('auto', null)).toBe('light');
		expect(resolveScheme('auto', undefined)).toBe('light');
	});
});
