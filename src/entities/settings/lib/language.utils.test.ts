import { resolveLanguage } from './language.utils';

describe('язык интерфейса', () => {
	it('выбранный в настройках важнее языка телефона', () => {
		expect(resolveLanguage('en', 'ru')).toBe('en');
		expect(resolveLanguage('ru', 'en')).toBe('ru');
	});

	it('без выбора русский на русском телефоне и английский на любом другом', () => {
		expect(resolveLanguage(null, 'ru')).toBe('ru');
		expect(resolveLanguage(null, 'de')).toBe('en');
		expect(resolveLanguage(null, null)).toBe('en');
	});
});
