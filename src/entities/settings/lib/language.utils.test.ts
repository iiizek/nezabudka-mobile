import { resolveLanguage } from './language.utils';

describe('resolveLanguage', () => {
	it('выбранный язык сильнее языка телефона', () => {
		expect(resolveLanguage('en', 'ru')).toBe('en');
		expect(resolveLanguage('ru', 'en')).toBe('ru');
		expect(resolveLanguage('ru', 'de')).toBe('ru');
	});

	it('без выбора русский телефон даёт русский', () => {
		expect(resolveLanguage(null, 'ru')).toBe('ru');
	});

	it('без выбора английский и любой другой телефон дают английский', () => {
		expect(resolveLanguage(null, 'en')).toBe('en');
		expect(resolveLanguage(null, 'de')).toBe('en');
		expect(resolveLanguage(null, null)).toBe('en');
		expect(resolveLanguage(null, undefined)).toBe('en');
		expect(resolveLanguage(null, '')).toBe('en');
	});
});
