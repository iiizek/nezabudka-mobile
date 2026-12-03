import { i18n } from './i18n';
import { en } from './locales/en';
import { ru } from './locales/ru';

/** Собирает ключи вида `a.b.c` без суффиксов форм множественного числа. */
function collectKeys(node: unknown, prefix = ''): string[] {
	if (typeof node !== 'object' || node === null) return [];

	return Object.entries(node).flatMap(([key, value]) => {
		const path = prefix ? `${prefix}.${key}` : key;

		return typeof value === 'string'
			? [path.replace(/_(zero|one|two|few|many|other)$/, '')]
			: collectKeys(value, path);
	});
}

function collectValues(node: unknown): string[] {
	if (typeof node === 'string') return [node];

	if (typeof node !== 'object' || node === null) return [];

	return Object.values(node).flatMap(collectValues);
}

describe('словари', () => {
	afterEach(async () => {
		await i18n.changeLanguage('ru');
	});

	it('содержат одни и те же ключи с точностью до форм множественного числа', () => {
		expect([...new Set(collectKeys(en))].sort()).toEqual([...new Set(collectKeys(ru))].sort());
	});

	it('не содержат пустых значений', () => {
		for (const value of [...collectValues(ru), ...collectValues(en)]) {
			expect(value.trim()).not.toBe('');
		}
	});

	it('показывают русский текст, если перевода на английском нет', async () => {
		const instance = i18n.createInstance();

		await instance.init({
			resources: { ru: { translation: { only: 'Только по-русски' } }, en: { translation: {} } },
			lng: 'en',
			fallbackLng: 'ru',
		});

		expect(instance.t('only')).toBe('Только по-русски');
		expect(instance.t('missing')).toBe('missing');
	});

	it('не искажает символы в подставленных значениях', () => {
		expect(i18n.t('payments.paidOnce', { name: 'Rent & Co. <b>' })).toBe(
			'Rent & Co. <b> оплачена и убрана в архив'
		);
	});
});
