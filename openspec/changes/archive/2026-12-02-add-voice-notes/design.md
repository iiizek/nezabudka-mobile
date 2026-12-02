## Context

Платёж живёт в `usePaymentStore` (`src/entities/payment/model/payment.store.ts`) и хранится в SQLite снимком целиком. Идентификатор создаёт `addPayment`, поэтому заметку можно привязать только к сохранённому платежу. Образец для данных «на телефоне, не в копии» — слайс `src/features/calendar-sync`: `persist`-стор на `safeStorage` (`src/shared/lib/safe-storage.ts`), подписка `usePaymentStore.subscribe`, запуск из `src/_app/bootstrap/AppProviders.tsx` (`startCalendarSync`). Форма платежа — `src/_pages/payment/ui/PaymentForm.tsx`; вложения там пока заменены временной ссылкой на фото (шаг 16). Файлы пишутся через `expo-file-system` (`File`, `Paths`), как в `src/shared/api/files.api.ts`. Пакета `expo-audio` в `package.json` ещё нет.

## Goals / Non-Goals

**Goals:** запись до 60 секунд, воспроизведение, удаление, одна заметка на платёж, работа в Expo Go, очистка вместе с платежом.
**Non-Goals:** см. proposal.

## Decisions

### Связи в отдельном persist-сторе, не в SQLite и не в платеже

Хранится `Record<paymentId, { uri, durationMs }>` в сторе `voice-notes` на AsyncStorage. Альтернатива — колонка в `payments` и поле в `Payment`: потребовала бы миграцию и правки снимка, облачной копии, CSV и их проверки, и пришлось бы решать, что значит заметка в копии без файла. Отдельный стор эти форматы не трогает. Цена: переустановка теряет заметки. Решение принято агентом из анализа кода и образца `calendar-sync`, пользователь его не задавал.

### Слайс `features/voice-notes`

Потребители: блок на странице платежа и подписка очистки в `_app`; шаг 16 добавит значок на карточку списка. Поэтому отдельный слайс, а не код в странице. Состав: `lib/voice-note.utils.ts` (предел 60 000 мс, `formatDuration`, `findOrphanedNoteIds`), `model/voice-notes.store.ts`, `model/voice-notes.files.ts` (копирование и удаление файла), `model/voice-notes.cleanup.ts` (`startVoiceNotesCleanup`), `index.ts`. Блок интерфейса и хуки записи и воспроизведения лежат в странице платежа (`ui/VoiceNoteSection.tsx` и приватные дочерние), потому что нужны только ей.

### Запись и воспроизведение через хуки `expo-audio`

Блок использует `useAudioRecorder`, `useAudioRecorderState`, `useAudioPlayer`, `useAudioPlayerStatus`; доступ — `AudioModule.requestRecordingPermissionsAsync()`, режим — `setAudioModeAsync({ allowsRecording, playsInSilentMode })`. Имена взяты из документации актуальной версии, для SDK 58 они не подтверждены; точные имена и поля (длительность записи, `currentTime`, `duration`, признак окончания, параметр каталога записи) до кода сверяются с типами `node_modules/expo-audio` (задача 1.2), расхождения правят этот документ. Хуки привязывают освобождение ресурсов к жизни компонента, поэтому уход с экрана останавливает запись и звук без ручного кода.

Предел 60 секунд проверяется программно по длительности из состояния записи и вызывает тот же обработчик остановки, что и кнопка. Параметр длительности самого рекордера не используется: его работа на Android не подтверждена.

### Копия файла в папку приложения

Запись создаётся в кэше. После остановки файл копируется в `Paths.document/voice-notes/<paymentId>-<время>.m4a`, затем сохраняется связь, затем удаляется файл прежней заметки (если была) и кэшевый файл. Имя с временем исключает совпадение путей, а порядок «сначала новая, потом удалить старую» оставляет прежнюю заметку целой при сбое. Если `expo-audio` умеет писать сразу в постоянный каталог (проверка в 1.2), копирование заменяется этим параметром.

### Очистка по сравнению списков

`startVoiceNotesCleanup` подписывается на `usePaymentStore` и при смене `payments` или `archived` вычисляет `findOrphanedNoteIds`: заметки, чьих платежей нет ни в `payments`, ни в `archived`. Это зона влияния: `markPaid` переносит разовый платёж из `payments` в `archived` одним `set`, а `undoPaid` возвращает обратно, и сравнение только по `payments` стёрло бы заметку. Подписка ставится после гидрации стора заметок и берёт текущие списки как исходные (как `startCalendarSync`), поэтому загрузка из базы при запуске ничего не удаляет. Ошибка удаления файла пишется в `console.warn`, а связь снимается всё равно: лишний файл безвреден, висячая связь нет.

### Время и ошибки

`formatDuration(ms)` даёт `м:сс` без локали, одинаково в RU и EN. Ошибки микрофона, записи, копирования и воспроизведения показываются через `Alert` или текстом в блоке и не пробрасываются.

## Risks / Trade-offs

- Поведение `expo-audio` на Android в Expo Go (запись, автоостановка, освобождение) проверяется только на телефоне, это в приёмке пользователя.
- Данные приложения очищаются целиком: файл и связь исчезают вместе, это допустимо.
- Если приложение закрыто во время записи, кэшевый файл остаётся до очистки кэша системой, связь не создаётся.
- Запись живёт в компоненте: уход с экрана платежа прерывает её без сохранения (так заложено в spec).

## Сверка с `expo-audio` 58.0.12

Проверено по типам в `node_modules/expo-audio`: `useAudioRecorder(RecordingPresets.HIGH_QUALITY)`, `useAudioRecorderState(recorder, interval)` с полем `durationMillis`, `recorder.prepareToRecordAsync()`, `record()`, `stop()`, `uri`, `AudioModule.requestRecordingPermissionsAsync()`, `setAudioModeAsync({ allowsRecording, playsInSilentMode })`, `useAudioPlayer(uri)`, `useAudioPlayerStatus` с полями `playing`, `currentTime`, `duration`, `error`, `player.seekTo(0)`. Расхождений с решением нет. Параметр `directory: 'document'` у рекордера не используется: запись остаётся в кэше и копируется в `voice-notes`, чтобы имя файла связывалось с платежом.

Отличия от первоначального текста: у существующей заметки есть кнопка «Записать заново» (иначе спецификация не давала бы способа перезаписи); пакет `expo-asset` поставлен как обязательная зависимость `expo-audio` (требование `expo-doctor`); очистка запускается после чтения базы платежей (`paymentsReady` в `AppProviders`).
