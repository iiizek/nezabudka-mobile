# Tasks

## 1. Зависимости и конфигурация

- [x] 1.1 Установить `npx expo install @react-native-async-storage/async-storage expo-system-ui`; в `app.json` заменить `"userInterfaceStyle": "light"` на `"automatic"`; свериться с документацией SDK 58 по `userInterfaceStyle`, `expo-system-ui` и `useColorScheme` и с документацией zustand по `persist` (`merge`, `hasHydrated`, `onFinishHydration`, поведение при ошибке хранилища); проверить `npx expo-doctor` и `npm run typecheck`

## 2. Выбор схемы

- [x] 2.1 Создать слайс `src/entities/settings` с `lib/theme-mode.utils.ts` (`resolveScheme`) и типом `ThemeMode`; написать `theme-mode.utils.test.ts`: «Светлая» и «Тёмная» не зависят от системной, «Авто» следует системной, «Авто» при `null` и `undefined` даёт светлую; проверить `npm test -- src/entities/settings`

## 3. Стор настроек

- [x] 3.1 Создать `model/settings.store.ts` (`themeMode`, `setThemeMode`, `initialSettingsState`, `persist` с AsyncStorage, `partialize`, `merge`, отбрасывающий неизвестный режим), хук `useSettingsHydrated` и публичный `index.ts`; написать `settings.store.test.ts` с моком AsyncStorage: режим по умолчанию `auto`, `setThemeMode` меняет режим, неизвестное сохранённое значение читается как `auto`; проверить `npm test -- src/entities/settings`, `npm run lint:fsd` и `npm run typecheck`

## 4. Применение схемы

- [x] 4.1 В `AppProviders` брать тему по `resolveScheme(themeMode, useColorScheme())`, строить `navigationTheme` из выбранной темы, задавать `StatusBar` по схеме, скрывать сплэш при готовности шрифтов и настроек (не зависая при ошибке шрифтов); проверить `npm run lint`, `npm run typecheck` и поиском по `src` и `app`, что `lightTheme` как константа провайдера и hex-цвета вне `tokens.ts` не остались
- [x] 4.2 Создать `src/_pages/settings/ui/ThemeModeSetting.tsx` (подпись «Тема», `SegmentedControl` «Авто / Светлая / Тёмная») и подключить остров «Оформление» в `SettingsPage` через `children` `StubScreen`; проверить `npm run lint`, `npm run typecheck` и `npm run lint:fsd`

## 5. Документация и итоговая проверка

- [x] 5.1 В `PLAN.md` (шаг 7) и в скилле `ui-theme` (раздел «Схема оформления», упоминания «до шага 7» и `userInterfaceStyle: "light"`) описать итог: стор в `entities/settings`, режимы, `userInterfaceStyle: automatic`; проверить поиском по тексту, что упомянутые пути и имена существуют, а устаревших фраз «до шага 7 провайдер всегда отдаёт» не осталось
- [x] 5.2 Прогнать `npm run lint`, `npm run typecheck`, `npm test`, `npx expo-doctor` без ошибок, просмотреть добавленные комментарии по правилам `AGENTS.md`
