import { initReactI18next } from 'react-i18next';
import { createInstance } from 'i18next';

import { en } from './locales/en';
import { ru } from './locales/ru';

// Ресурсы лежат в памяти, поэтому инициализация синхронна и первый кадр не показывает ключи.
const i18n = createInstance();

void i18n.use(initReactI18next).init({
	resources: { ru: { translation: ru }, en: { translation: en } },
	lng: 'ru',
	fallbackLng: 'ru',
	// React Native не экранирует HTML, а экранирование исказило бы имя «Rent & Co.».
	interpolation: { escapeValue: false },
	initAsync: false,
});

export { i18n };
