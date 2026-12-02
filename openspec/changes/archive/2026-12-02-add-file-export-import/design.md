# Design

## Context

Проверено по коду:

- Настройки: `SettingsPage.tsx` собирает острова `CloudSetting` и `ThemeModeSetting` в `ScrollView`; хук `useCloudBackup.hook.ts` в `src/_pages/settings/lib/hooks` держит флаг «операция идёт» в `ref` и показывает итог через `Alert` с промисом-подтверждением (`ask`). Эту схему повторяем.
- Данные: `usePaymentStore` хранит `payments`, `archived`, `history`; `restoreSnapshot(snapshot)` заменяет все три списка целиком. Запись в SQLite идёт подпиской `usePaymentStore.subscribe` в `payment.persistence.ts`, поэтому замена через `restoreSnapshot` сохраняется без дополнительных действий (так же работает облачное восстановление, `cloud.actions.ts`).
- Формат копии: `buildBackupDocument` и `parseBackupDocument` лежат в `src/features/cloud-backup/lib/backup.utils.ts`, схема zod — в `model/backup.schema.ts`. `parseBackupDocument` возвращает `null` для повреждённого документа и отбрасывает историю без платежа; тесты — `backup.utils.test.ts`. В публичном API `features/cloud-backup/index.ts` этих функций нет, `IPaymentSnapshot` экспортирует `@/entities/payment`.
- Клиенты внешних служб лежат в `src/shared/api` (`firebase.api.ts`, `rates.api.ts`), и тесты подменяют их модуль целиком (`cloud.actions.test.ts` мокает `@/shared/api/firebase.api`).
- Пакеты: `expo-file-system@58.0.15` есть в `node_modules` и `package-lock.json`, но не в `package.json`; `expo-sharing` и `expo-document-picker` не установлены. API SDK 58 `expo-file-system`: классы `File` и `Paths`, `file.create({ overwrite })`, `file.write(string)`, `file.text()` (`node_modules/expo-file-system/build/internal/NativeFileSystem.types.d.ts`, `File.types.d.ts`).
- Тексты: словари `ru.ts` и `en.ts` в `src/shared/i18n/locales`, парность ключей проверяет `locales.test.ts`; компонент с текстом из глобального языка получает `'use no memo'` (скилл `i18n`, пример `CloudAccount.tsx`).

## Goals / Non-Goals

**Goals:**
- Один формат JSON и одна проверка для файла и для облака.
- Чистые функции для CSV, имён файлов и разбора файла, которые проверяет тест без устройства.
- Работа с устройством (запись, «Поделиться», выбор файла) собрана в одном модуле, который тесты подменяют.

**Non-Goals:**
- Всё из «Не-цели» proposal.
- Общий слой «файлы приложения» для фото и аудио (шаги 15–16): там понадобятся копии в папке приложения, это другая задача.

## Decisions

### Код живёт в странице настроек, а не в новом слайсе

Экспорт и импорт нужны только вкладке «Настройки», поэтому по правилу AGENTS.md («код сначала кладётся в страницу») файлы лежат в `src/_pages/settings`: `lib/data-files.utils.ts`, `model/data-files.actions.ts`, `lib/hooks/useDataFiles.hook.ts`, `ui/DataFilesSetting.tsx` и приватная `ui/DataRow.tsx`. Это решение из конвенций проекта, а не из требования пользователя.

### Формат и проверка — из `cloud-backup`

Файл JSON — документ версии 1 (`buildBackupDocument`), разбор — `parseBackupDocument`. Для этого `features/cloud-backup/index.ts` экспортирует обе функции; страница настроек уже зависит от этого слайса (`CloudSetting`, `useCloudBackup.hook.ts`), поэтому направление импортов не меняется.
Альтернатива: перенести документ и схему в `entities/payment`, чтобы формат принадлежал сущности. Она чище по смыслу, но требует переноса схемы и двух тестов; для учебного проекта выбираем меньший объём. Если формат начнёт разъезжаться у файла и облака, перенос делается отдельным изменением.
Сообщение `JSON.parse` и ошибки схемы пользователю не показываются: любая ошибка разбора даёт одно сообщение «Файл не подходит…». Метка порядка байтов (`﻿`) срезается до `JSON.parse`, потому что редакторы Windows добавляют её к JSON.

### CSV строится вручную

Таблица из восьми колонок собирается чистой функцией: BOM, строка заголовков, строки платежей (активные, затем архивные, внутри группы порядок стора). Поле берётся в кавычки, если содержит `;`, `"`, `\r` или `\n`; кавычка удваивается; строки разделены `\r\n`. Сумма пишется `String(amount)`, без `Intl`: файл — данные, а не интерфейс, и не должен зависеть от языка (спека «Английский интерфейс»).
Альтернатива: библиотека CSV — лишняя зависимость ради тридцати строк.

### Устройство — модуль `src/shared/api/files.api.ts`

Две функции: `shareTextFile(name, content, mimeType)` (пишет файл в `Paths.cache` с перезаписью, проверяет `Sharing.isAvailableAsync()`, вызывает `Sharing.shareAsync` с `mimeType` и `dialogTitle`) и `pickTextFile()` (`DocumentPicker.getDocumentAsync({ type: '*/*', copyToCacheDirectory: true })`, при отмене возвращает `null`, иначе читает `File.text()` по `uri` первого ресурса). Ошибки поднимаются как есть, а действия переводят их в результаты. Закрытие окна «Поделиться» на Android штатно завершает промис без ошибки, поэтому отдельной ветки отмены нет (то, что промис именно так завершается на Android в Expo Go, проверяет пользователь).
Сигнатуры и опции всех трёх пакетов при apply сверяются с типами в `node_modules` и документацией SDK 58: по документации `latest` `getDocumentAsync` возвращает `canceled` и `assets` с полем `uri`, но для SDK 58 это ещё не подтверждено по установленным типам.
Альтернативы: `File.pickFileAsync` из `expo-file-system` (см. допущение в proposal) и `Share` из React Native (передаёт только текст, а не файл).

### Действия возвращают результат, а не показывают окна

`exportPaymentsCsv()`, `exportBackup()` и `importBackup(confirmReplace)` возвращают объединения вида `{ kind: 'shared' | 'empty' | 'error' }` и `{ kind: 'imported' | 'cancelled' | 'invalid' | 'unreadable' | 'error' }`; окна `Alert` и сообщения показывает хук, как в `useCloudBackup.hook.ts`. Так логику проверяет тест без `Alert`. Подтверждение приходит промисом `confirmReplace(paymentCount)`; замена идёт только после `true`.
Защита от повторного нажатия — флаг в `ref` в хуке (состояние обновляется после рендера и пропускает второе нажатие, как в `useCloudBackup.hook.ts`), а доступность строк — по состоянию `operation`.

### Зона влияния: импорт и существующие данные

Импорт использует `restoreSnapshot`, а значит, одновременно меняет данные, которые читают список, «Итоги» и отмена оплаты. Тест действия `data-files.actions.test.ts` проверяет комбинацию «импорт, затем `undoPaid` записи из файла» на настоящем сторе (без устройства и без SQLite): срок возвращается прежний. Запись в SQLite после замены уже покрыта `payment.persistence.test.ts` и сценарием облачного восстановления; новый тест на неё не нужен.

### Имена файлов и дата

Дата в имени — `toDayString(new Date())` по локальному календарю (`@/entities/payment`). Функция имени принимает дату параметром, чтобы тест не зависел от текущего дня (в тесте — фиксированное время по скиллу `testing`).

## Risks / Trade-offs

- [Android-провайдер вернул `content://`, который `File` не читает] → `copyToCacheDirectory: true` копирует файл в кэш до чтения; ошибка чтения даёт «Не удалось прочитать файл» без потери данных. Реальное поведение на телефоне проверяет пользователь (критерий 8).
- [Русский Excel не разобрал колонки или кириллицу] → разделитель `;` и BOM выбраны под него; если файл открывается плохо, меняется только `buildPaymentsCsv`, форматы данных не затронуты.
- [Импорт подменил данные не тем файлом] → подтверждение показывает число платежей, замена необратима; отмены импорта нет. Для учебного проекта принято: резервную копию делает сам пользователь перед импортом.
- [Пустой файл с валидным JSON затирает данные] → файл с `payments: []` проходит проверку, подтверждение показывает «0 платежей».
- [Большой файл блокирует интерфейс] → не рассматриваем: данные учебного объёма (допущение в proposal).
- [Импорт в тестах тянет Firebase через `cloud-backup`] → тесты мокают `@/shared/api/firebase.api` так же, как `cloud.actions.test.ts`.
- [Устаревший кэш] → файл экспорта пишется в `Paths.cache` с перезаписью; очистку делает система.

## Уточнения при реализации

- Типы SDK 58 совпали с описанием раздела «Устройство»: `getDocumentAsync` возвращает `canceled` и `assets[].uri`, `File.create({ overwrite })`, `write` и `text` есть, у `Sharing.shareAsync` есть `mimeType` и `dialogTitle`.
- `importBackup` не имеет результата `error`: любой сбой выбора или чтения файла даёт `unreadable`, а запись в стор не бросает.
- `npx expo install expo-sharing` добавил `expo-sharing` в `plugins` файла `app.json`; настроек у плагина нет, на работу в Expo Go он не влияет.
