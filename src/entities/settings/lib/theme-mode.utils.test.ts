import { resolveScheme } from './theme-mode.utils';

describe('тема', () => {
	it('выбранная в настройках не зависит от телефона', () => {
		expect(resolveScheme('light', 'dark')).toBe('light');
		expect(resolveScheme('dark', 'light')).toBe('dark');
	});

	it('в режиме «Авто» следует за телефоном, а если он её не сообщил — светлая', () => {
		expect(resolveScheme('auto', 'dark')).toBe('dark');
		expect(resolveScheme('auto', 'light')).toBe('light');
		expect(resolveScheme('auto', null)).toBe('light');
	});
});
