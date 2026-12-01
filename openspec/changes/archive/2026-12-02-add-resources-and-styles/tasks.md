# Tasks

## 1. Зависимости

- [x] 1.1 Поставить `react-native-svg`, `@expo-google-fonts/exo-2`, `@expo-google-fonts/inter` через `npx expo install`; проверить `npx expo-doctor` без проблем и наличие пакетов в `package.json`

## 2. Тема и шрифты

- [x] 2.1 Создать `src/shared/ui/theme`: `tokens.ts` со светлым и тёмным наборами одной формы по таблице скилла `ui-theme` (цвета, размеры, радиусы, роли типографики с семействами шрифтов), контекст с `useTheme()` и `createStyles`; проверить `npm run typecheck` (одинаковую форму наборов гарантирует тип)
- [x] 2.2 Создать `src/_app` с `AppProviders`: загрузка шрифтов через `useFonts`, удержание и скрытие сплэша, провайдер темы со светлыми токенами, тема навигации с цветами холста; подключить в `app/_layout.tsx`; проверить `npm run lint` (steiger без ошибок) и `npm run typecheck`

## 3. Иконки и кит

- [x] 3.1 Поставить `@tabler/icons-react-native` и создать `src/shared/ui/icons`: компонент `Icon`, принимающий иконку Tabler, и правило ESLint против импорта из корня пакета; иконки (чек, график, ползунки, плюс, стрелка назад) импортируются напрямую; проверить `npm run typecheck` и `npm run lint`
- [x] 3.2 Создать компоненты `island`, `app-text`, `button`, `icon-button`, `screen-header` в `src/shared/ui`, только на токенах темы; у кнопки-иконки обязательная подпись для диктора и область не меньше 44×44; проверить `npm run lint`, `npm run typecheck` и поиск hex-цветов в `src/shared/ui` вне `theme/tokens.ts` (ничего не найдено)

## 4. Навигация и экраны

- [x] 4.1 Сделать `TabBar` и хук опций шапки стека в `src/_app/navigation`; в `app/(tabs)/_layout.tsx` передать `tabBar` и иконки вкладок, в `app/_layout.tsx` применить опции шапки; проверить `npm run lint` и `npm run typecheck`
- [x] 4.2 Перевести `StubScreen` на `ScreenHeader`, `Island`, `Button` и `AppText`; убрать цвета, заданные вручную, из `src` и `app`; проверить поиском hex-цветов по `src` и `app` вне `theme/tokens.ts` (ничего не найдено)
- [x] 4.3 Проверить в веб-версии (`expo-web`, размер телефона): скриншоты трёх вкладок, платежа, входа и фото чека — фон холста, заголовки Exo 2, плашка текущей вкладки; в дереве доступности три вкладки с подписями и выбранная текущая

## 5. Иконка и сплэш

- [x] 5.1 Нарисовать SVG-исходники в `assets/brand/` (`icon.svg`, `adaptive-foreground.svg`, `adaptive-monochrome.svg`, `splash.svg`); у адаптивных слоёв диаметр цветка не больше 60% стороны; проверить просмотром отрисованных SVG
- [x] 5.2 Добавить скрипт `npm run icons` с вызовами `npx -y @resvg/resvg-js-cli@2.6.2-beta.1 --fit-width`, сгенерировать PNG в `assets/images`, удалить `android-icon-background.png`; проверить размеры PNG командой `file` и просмотром картинок
- [x] 5.3 Обновить `app.json`: `android.adaptiveIcon.backgroundColor` `#4cc6f1` без `backgroundImage`, сплэш с `backgroundColor` `#f4f4f4` и новым `splash-icon.png`; проверить `npx expo-doctor` и фавикон на вкладке веб-версии

## 6. Документация и итоговая проверка

- [x] 6.1 В `PLAN.md` перенести поле и сегментный переключатель из шага 2 в шаг 4; в скилле `ui-theme` отразить фактическое устройство темы (`useTheme`, `createStyles`, семейства шрифтов вместо `fontWeight`, состав кита на шаге 2); проверить поиском, что упомянутые пути и имена существуют
- [x] 6.2 Прогнать `npm run lint`, `npm run typecheck`, `npx expo-doctor` — без ошибок
