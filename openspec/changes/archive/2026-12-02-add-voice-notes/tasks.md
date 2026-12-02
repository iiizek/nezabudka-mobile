# Tasks

## 1. Зависимость и конфигурация

- [x] 1.1 Выполнить `npx expo install expo-audio`; проверить, что пакет в `package.json` и `npx expo-doctor` не даёт новых предупреждений
- [x] 1.2 Свериться с типами `node_modules/expo-audio` и документацией SDK 58 (`useAudioRecorder`, `RecordingPresets`, `useAudioRecorderState` и поле длительности, `AudioModule.requestRecordingPermissionsAsync`, `setAudioModeAsync`, `useAudioPlayer`, `useAudioPlayerStatus`, `seekTo`, параметр каталога записи); расхождения с `design.md` записать в design и поправить решение до кода
- [x] 1.3 В `app.json` добавить плагин `expo-audio` с текстом доступа к микрофону на русском; проверить, что `app.json` разбирается (`node -e "JSON.parse(require('fs').readFileSync('app.json','utf8'))"`) и `npx expo-doctor` не жалуется на конфигурацию

## 2. Слайс voice-notes

- [x] 2.1 Создать `src/features/voice-notes/lib/voice-note.utils.ts`: предел длины, `formatDuration`, `findOrphanedNoteIds` (требования «Запись заметки», «Заметка следует за платежом», «Тексты заметок»); проверить новым `voice-note.utils.test.ts`: 0 мс даёт «0:00», 12 400 мс даёт «0:12», 60 000 мс даёт «1:00», платёж только в архиве не осиротел, платёж пропал из обоих списков осиротел, пустые списки
- [x] 2.2 Создать `src/features/voice-notes/model/voice-notes.store.ts`: связи `paymentId` → `{ uri, durationMs }`, действия `setNote`, `removeNote`, `persist` на `safeStorage`, неверная форма читается как пустая (требование «Файлы и связи на телефоне»); проверить новым `voice-notes.store.test.ts` с моком AsyncStorage: связи сохраняются и читаются, повреждённые данные дают пустое состояние; затем `npm run typecheck`
- [x] 2.3 Создать `src/features/voice-notes/model/voice-notes.files.ts`: копирование записи в `Paths.document/voice-notes` и удаление файла с проглатыванием ошибки (решение «Копия файла в папку приложения»); проверить `npm run typecheck` и `npm run lint`
- [x] 2.4 Создать `src/features/voice-notes/model/voice-notes.cleanup.ts` с `startVoiceNotesCleanup()` и публичный `index.ts` слайса; проверить новым `voice-notes.cleanup.test.ts` с настоящим `usePaymentStore` и моком файловых операций: `deletePayment` удаляет связь и файл, `markPaid` разового платежа сохраняет заметку и `undoPaid` оставляет её, `restoreSnapshot` без платежа удаляет заметку, загрузка списка при запуске ничего не удаляет, сбой удаления файла снимает связь и не бросает; затем `npm run lint:fsd`, `npm run lint` и `npm run typecheck`
- [x] 2.5 Подключить `startVoiceNotesCleanup()` в `src/_app/bootstrap/AppProviders.tsx` отдельным эффектом (без удержания сплэша); проверить `npm run typecheck` и `npm run lint:fsd`

## 3. Интерфейс и тексты

- [x] 3.1 Добавить ключи `voiceNote.*` в `src/shared/i18n/locales/ru.ts` и `en.ts` (заголовок, «Записать заметку», остановка, воспроизведение, пауза, удаление, подтверждения замены и удаления, отказ в микрофоне, ошибка воспроизведения, подписи для дикторов); проверить `npm test -- src/shared/i18n`
- [x] 3.2 Создать в `src/_pages/payment` хуки записи и воспроизведения (`lib/hooks`) и компоненты `ui/VoiceNoteSection.tsx` и приватные дочерние по блоку «Голосовая заметка» макета `docs/mockup/Main.dc.html` (цвета и отступы из темы, кнопки с ролью и подписью, недоступность во время записи и запуска); подключить блок в `PaymentForm.tsx` только для существующего платежа; проверить `npm run lint` и `npm run typecheck`
- [x] 3.3 Проверить поиском, что в новых файлах нет захардкоженных цветов и русских строк вне словарей (`rg "#[0-9a-fA-F]{3,6}|[А-Яа-я]" src/_pages/payment src/features/voice-notes`, допустимы только комментарии и тексты тестов)

## 4. Документы и итоговая проверка

- [x] 4.1 Обновить `PLAN.md` (решение шага 15: хранение связей, папка файлов, предел, блок только у сохранённого платежа) и `AGENTS.md` (раздел «Структура»: слайс `features/voice-notes`); проверить поиском, что упомянутые в тексте пути, имена и команды существуют в репозитории
- [x] 4.2 Прогнать `npm test -- src/features/voice-notes src/shared/i18n src/features/cloud-backup src/_pages/settings src/entities/payment`, затем полный `npm run lint`, `npm run typecheck` и `npx expo-doctor`; все без ошибок
