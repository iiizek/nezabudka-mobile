import { i18n } from './i18n';
import { en } from './locales/en';
import { ru } from './locales/ru';

interface IDictionary {
	[key: string]: string | IDictionary;
}

const PLURAL_SUFFIX = /_(one|few|many|other)$/;

/** Собирает из словаря пары «ключ вида `payments.title` — текст». */
function getTexts(dictionary: IDictionary, prefix = ''): [string, string][] {
	return Object.entries(dictionary).flatMap(([key, value]) =>
		typeof value === 'string' ? [[prefix + key, value] as [string, string]] : getTexts(value, `${prefix}${key}.`)
	);
}

/** Возвращает ключи без окончаний `_one`, `_few`: набор форм у языков разный. */
function getKeys(dictionary: IDictionary) {
	return new Set(getTexts(dictionary).map(([key]) => key.replace(PLURAL_SUFFIX, '')));
}

/** Возвращает склоняемые ключи, у которых нет какой-то из форм. */
function findIncompletePlurals(dictionary: IDictionary, forms: string[]) {
	const keys = getTexts(dictionary).map(([key]) => key);
	const plurals = keys.filter((key) => PLURAL_SUFFIX.test(key)).map((key) => key.replace(PLURAL_SUFFIX, ''));

	return plurals.filter((key) => forms.some((form) => !keys.includes(`${key}_${form}`)));
}

describe('словари', () => {
	it('содержат одни и те же ключи', () => {
		expect(getKeys(en)).toEqual(getKeys(ru));
	});

	it('не содержат пустых текстов', () => {
		expect([...getTexts(ru), ...getTexts(en)].filter(([, text]) => text.trim() === '')).toEqual([]);
	});

	it('содержат все формы склоняемых слов', () => {
		expect(findIncompletePlurals(ru, ['one', 'few', 'many', 'other'])).toEqual([]);
		expect(findIncompletePlurals(en, ['one', 'other'])).toEqual([]);
	});
});

it('название платежа в тексте не искажается', () => {
	expect(i18n.t('payments.paidOnce', { name: 'Rent & Co.' })).toBe('Rent & Co. оплачена и убрана в архив');
});
