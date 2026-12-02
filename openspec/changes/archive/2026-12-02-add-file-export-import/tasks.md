# Tasks

## 1. Зависимости и модуль устройства

- [x] 1.1 Выполнить `npx expo install expo-file-system expo-sharing expo-document-picker`; сверить версии с SDK 58 командой `npx expo-doctor` (без новых предупреждений о версиях) и убедиться, что три пакета есть в `package.json`
- [x] 1.2 Свериться с типами пакетов в `node_modules` и документацией SDK 58 (`File`, `Paths.cache`, `create({ overwrite })`, `write`, `text`, `Sharing.shareAsync` и `isAvailableAsync`, `getDocumentAsync` с `canceled` и `assets`); расхождения с `design.md` записать в design и поправить решение до кода
- [x] 1.3 Создать `src/shared/api/files.api.ts` с `shareTextFile(name, content, mimeType)` и `pickTextFile()` по разделу «Устройство» design; проверить `npm run typecheck` и `npm run lint`

## 2. Чистая логика файлов

- [x] 2.1 Экспортировать `buildBackupDocument` и `parseBackupDocument` из `src/features/cloud-backup/index.ts` (требования «Резервная копия в JSON», «Проверка файла при импорте»); проверить существующим `npm test -- src/features/cloud-backup` и `npm run lint:fsd`
- [x] 2.2 Создать `src/_pages/settings/lib/data-files.utils.ts`: сборка CSV (BOM, заголовок, экранирование, активные затем архивные), имена файлов по дате, текст резервной копии из снимка, разбор текста файла (срез BOM, `JSON.parse` с перехватом ошибки, `parseBackupDocument`, результат «снимок или `null`»); проверить новым `data-files.utils.test.ts` на примерах: заметка с `;`, `"` и переводом строки, сумма 24,90, архивный платёж, пустая заметка, круг «собрать и разобрать», BOM, не-JSON, CSV вместо JSON, неверная версия, имя файла при фиксированной дате (`useFakeTimers` по скиллу `testing`), затем `npm run lint` и `npm run typecheck`
- [x] 2.3 Создать `src/_pages/settings/model/data-files.actions.ts`: `exportPaymentsCsv`, `exportBackup`, `importBackup(confirmReplace)` с результатами из design (пусто — без файла и без «Поделиться», отмена выбора и отказ без изменений, непригодный и нечитаемый файл без изменений, замена через `restoreSnapshot`); проверить новым `data-files.actions.test.ts` с моками `@/shared/api/files.api` и `@/shared/api/firebase.api`: пустые данные, успешный экспорт отдаёт имя и тип файла, импорт заменяет данные, отказ и негодный файл не меняют стор, импорт и затем `undoPaid` возвращает прежний срок; затем `npm run lint` и `npm run typecheck`

## 3. Интерфейс и тексты

- [x] 3.1 Добавить ключи `data.*` в `src/shared/i18n/locales/ru.ts` и `en.ts` (название острова, три строки и подсказки, подписи для диктора, «Нет данных для экспорта», «Не удалось передать файл», «Файл не подходит…», «Не удалось прочитать файл», подтверждение замены с числом платежей через формы множественного числа, сообщение об успехе); проверить `npm test -- src/shared/i18n`
- [x] 3.2 Создать `src/_pages/settings/lib/hooks/useDataFiles.hook.ts` (флаг в `ref`, состояние `operation`, `Alert` для результатов и подтверждения замены) и `ui/DataRow.tsx`, `ui/DataFilesSetting.tsx` по секции «Данные» макета `docs/mockup/Main.dc.html` (иконки Tabler `IconTable`, `IconDownload`, `IconUpload`, цвета и отступы из темы, кнопки с ролью и подписью, недоступность строк во время операции); подключить остров в `SettingsPage.tsx` после `ThemeModeSetting` и поправить её JSDoc; проверить `npm run lint` и `npm run typecheck`
- [x] 3.3 Проверить поиском, что в новых файлах нет захардкоженных цветов и русских строк вне словарей (`rg "#[0-9a-fA-F]{3,6}|[А-Яа-я]" src/_pages/settings src/shared/api/files.api.ts`, допустимы только комментарии)

## 4. Документы и итоговая проверка

- [x] 4.1 Обновить в `PLAN.md` решение шага 13 (формат файлов, колонки CSV, остров «Данные на телефоне», `expo-document-picker`); проверить поиском по `PLAN.md`, что упомянутые пути и имена существуют в репозитории
- [x] 4.2 Прогнать `npm test -- src/_pages/settings src/features/cloud-backup src/shared/i18n`, затем полный `npm run lint` и `npm run typecheck`; все без ошибок
