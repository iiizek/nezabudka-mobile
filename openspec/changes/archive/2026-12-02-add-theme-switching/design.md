# Design

## Context

Проверено по коду:

- `AppProviders` держит `const theme = lightTheme`, строит `navigationTheme` из его цветов вне компонента, отдаёт тему в `ThemeContext.Provider` и ставит `StatusBar style` по `theme.scheme`; сплэш скрывается, когда загружены шрифты (`src/_app/bootstrap/AppProviders.tsx`).
- `lightTheme` и `darkTheme` имеют тип `Theme` с общим набором ролей (`src/shared/ui/theme/tokens.ts`); `useTheme()` и `createStyles` читают `ThemeContext`, так что смена значения контекста пересчитывает стили всех компонентов (`theme.context.ts`). Захардкоженных hex-цветов вне `tokens.ts` нет (поиск по `src` и `app`).
- Шапки стека берут цвета из `useTheme()` в `useStackScreenOptions`, а `RootStack` рендерится внутри `AppProviders` (`app/_layout.tsx`), поэтому они получат новую тему через контекст.
- Слайса `entities/settings` и зависимости `@react-native-async-storage/async-storage` нет (`src/entities` содержит только `payment`, пакета нет в `node_modules`). `app.json` содержит `"userInterfaceStyle": "light"`, `expo-system-ui` не установлен.
- `SettingsPage` — `StubScreen` со ссылкой на `/login`; `StubScreen` принимает `children` (`src/_pages/settings/ui/SettingsPage.tsx`, `StubScreen.tsx`).
- `SegmentedControl` принимает `label`, `options` (значение, подпись), `value`, `onChange`, повторное нажатие выбор не снимает (`SegmentedControl.tsx`, спека `visual-theme`).
- Конвенции стора настроек (`persist`, `createJSONStorage(() => AsyncStorage)`, `name`, `version`, `partialize`, сплэш до `hasHydrated`, сброс в тестах через экспортированное начальное состояние) описаны в скилле `zustand-store`.
- Документация Expo: `userInterfaceStyle` по умолчанию `light`; на Android требует `expo-system-ui` (https://docs.expo.dev/versions/latest/config/app/). Работает ли это в Expo Go без сборки, из документации не следует (см. допущение в proposal).

Макет (`docs/mockup/Main.dc.html`, секция `aria-label="Оформление"`): остров с подписью «Тема» и сегментами «Авто», «Светлая», «Тёмная» со значками; под ним «Язык» (шаг 12).

## Goals / Non-Goals

**Goals:**
- Выбор схемы — чистая функция с тестом, компоненты только применяют результат.
- Выбор переживает перезапуск, интерфейс не показывается до чтения сохранённого.

**Non-Goals:**
- Всё из «Не-цели» proposal: язык, тёмный сплэш, анимация перехода, значки в сегментах.

## Decisions

### Слайс `entities/settings`

Стор настроек нужен и провайдеру приложения (`_app`), и экрану настроек (`_pages/settings`), поэтому по правилам `AGENTS.md` (код нужен в нескольких местах) он выносится в слайс `src/entities/settings` с публичным API в `index.ts`:

- `model/settings.store.ts`: `themeMode: 'auto' | 'light' | 'dark'`, действие `setThemeMode(mode)`, `initialSettingsState` для сброса в тестах. Альтернатива «хранить режим в `useState` провайдера» отвергнута: выбор делается в другом месте дерева и должен сохраняться.
- `lib/theme-mode.utils.ts`: `resolveScheme(mode, systemScheme)` возвращает `'light' | 'dark'`; `systemScheme` — значение `useColorScheme()` (`'light' | 'dark' | null | undefined`).
- Тип `ThemeMode` лежит в слайсе (`model/settings.types.ts`); подписи сегментов собирает страница.

Выбрано решение «стор + чистая функция», а не контекст режима: конвенции проекта требуют стор (скилл `zustand-store`), а контекст добавил бы второй источник правды.

### Сохранение и сплэш

`persist` с `createJSONStorage(() => AsyncStorage)`, `name: 'settings'`, `version: 1`, `partialize` сохраняет только `themeMode`. Неизвестное значение режима отбрасывается при слиянии (`merge`): если сохранённое значение не из `auto | light | dark`, остаётся `auto`. Готовность стора даёт хук `useSettingsHydrated()` в слайсе (`persist.hasHydrated()` плюс подписка `onFinishHydration`); `AppProviders` скрывает сплэш, когда готовы и шрифты, и настройки. Подписка на завершение чтения из внешнего хранилища — синхронизация с внешней системой, поэтому здесь допустим эффект. В zustand 5 при ошибке чтения `persist` не завершает гидрацию (проверено по `node_modules/zustand/middleware.js`, `hydrate`): `hasHydrated` остаётся `false`. Поэтому `persist` получает обёртку над AsyncStorage, которая глотает ошибки: чтение при ошибке возвращает `null`, и приложение открывается в «Авто», а не зависает на сплэше.

Зона влияния: сплэш теперь зависит от двух условий (шрифты и настройки), и ошибка одного не должна держать сплэш бесконечно, как уже сделано для шрифтов (`fontsError`).

### Применение схемы в `AppProviders`

`AppProviders` читает `themeMode` из стора и `useColorScheme()` из `react-native`, считает `resolveScheme`, выбирает `lightTheme` или `darkTheme`. `navigationTheme` строится из выбранной темы внутри компонента (с `useMemo` не нужен: проект собирается с React Compiler, `experiments.reactCompiler` в `app.json`). `StatusBar style` задаётся явно по `theme.scheme` (скилл `ui-theme`: `auto` смотрит на систему, а не на выбор). Для `expo-router` `DefaultTheme` остаётся основой: `dark` в навигационной теме выставляется по схеме.

### `app.json`: `userInterfaceStyle`

Значение меняется на `automatic` и ставится `expo-system-ui` (`npx expo install expo-system-ui`). Без этого на Android `useColorScheme()` не получает системную тёмную тему, и режим «Авто» не работал бы. Решение вытекает из документации Expo, а не из прямого требования пользователя. Побочный эффект: нативные элементы (диалоги `Alert`, системный выбор даты) следуют системной теме, а не выбору в приложении. При выборе «Светлая» на тёмном телефоне диалог будет тёмным. Принято как допустимое для учебного проекта; убрать расхождение можно через `Appearance.setColorScheme`, но это сверх пункта требований.

### Раздел «Оформление» в настройках

`SettingsPage` остаётся на `StubScreen` и получает в `children` остров «Оформление»: подпись «Тема» над `SegmentedControl` (`label='Тема'`), как `LabeledSegments` в форме платежа. Компонент `ThemeModeSetting` лежит в `src/_pages/settings/ui`. Значки сегментов не используются (нет в ките). Подпись сегмента читает `useSettingsStore((s) => s.themeMode)`, обработчик вызывает `useSettingsStore.getState().setThemeMode(mode)` (скилл `zustand-store`).

### Тестирование

Чистая логика покрывается тестом `resolveScheme` (все комбинации режима и системной схемы, включая `null`). Для стора проверяются значение по умолчанию, `setThemeMode` и отбрасывание неизвестного сохранённого значения; `AsyncStorage` в тесте мокается официальным `jest`-моком пакета. Применение схемы к экранам, статус-бар, сплэш и перезапуск проверяются вручную в Expo Go.
