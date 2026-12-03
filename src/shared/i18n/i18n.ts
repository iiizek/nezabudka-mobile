// Движок Hermes не знает правил склонения, и без этого пакета на телефоне выходит «5 платежа».
import 'intl-pluralrules';

import { initReactI18next } from 'react-i18next';
import { createInstance } from 'i18next';

import { en } from './locales/en';
import { ru } from './locales/ru';

const i18n = createInstance();

void i18n.use(initReactI18next).init({
	resources: { ru: { translation: ru }, en: { translation: en } },
	lng: 'ru',
	fallbackLng: 'ru',
	// Экранирование нужно для HTML, а здесь превратило бы «Rent & Co.» в «Rent &amp; Co.».
	interpolation: { escapeValue: false },
	// Словари уже в памяти, поэтому можно не ждать и не показывать ключи вместо текста.
	initAsync: false,
});

export { i18n };
