# Design

## Context

Мотивация и объём: `proposal.md`. Что подтверждено в коде:

- `src/_pages/login/ui/LoginPage.tsx` и `SettingsPage.tsx` — заглушки `StubScreen`; в `SettingsPage` есть ссылка «Войти в облако» на `/login` и остров темы `ThemeModeSetting`. Маршрут `login` в `app/_layout.tsx` объявлен как `presentation: 'modal'` с заголовком «Облако».
- `usePaymentStore` (`src/entities/payment/model/payment.store.ts`) хранит `payments`, `archived`, `history`; действия заменяют массивы целиком. `createPaymentStorage` (`payment.persistence.ts`) подписывается на стор и при смене ссылки любого из трёх массивов записывает снимок в SQLite через очередь. Значит, замена трёх массивов одним `set` сама попадёт в базу.
- Снимок данных описан типом `IPaymentSnapshot` (`payment.rows.utils.ts`), наружу из `@/entities/payment` не экспортируется. `rowsToSnapshot` из того же файла уже отбрасывает строки с неизвестной валютой, повтором, напоминанием и историю без платежа.
- Тип платежа `Payment` не содержит фото, аудио и календаря (`payment.types.ts`); они появятся на шагах 14–16.
- Настройки — `useSettingsStore` с `persist` и AsyncStorage (`@react-native-async-storage/async-storage` 2.2.0 в `package.json`); Firebase в проекте нет (`package.json`), `.env` и `.env.example` отсутствуют, `.env` в `.gitignore`.
- В `shared/api` лежит один клиент — `rates.api.ts` с `fetch` и обрывом по времени. В `shared/ui` есть `TextField` (поддерживает `accessory`, `error`), `SegmentedControl`, `Button`, `IconButton`, `Island`; форма платежа построена на react-hook-form и zod 3 (`src/_pages/payment/model/paymentForm.schema.ts`, скилл `forms`).
- `AppProviders` держит сплэш до готовности шрифтов, настроек и платежей; Firebase в этот список включать нельзя (требование «не задерживать экраны»).
- Документация Firebase JS SDK (context7, `firebase/firebase-js-sdk`): на React Native Auth создаётся через `initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) })`; обещание `setDoc` не завершается, пока нет связи с сервером.

## Goals / Non-Goals

**Goals:**
- Закрыть пункт 11 минимальным кодом: один клиент SDK, одно хранилище состояния входа, два действия (сохранить, восстановить), две формы вывода (экран входа, остров в настройках).
- Вся проверка копии и преобразования — чистые функции с тестами без Firebase.

**Non-Goals:**
- Абстракция «провайдер облака», офлайн-очередь записи, постоянный кеш Firestore, наблюдатели документа (`onSnapshot`), Cloud Functions.
- Хранение копии по частям (документ на платёж): записать «снимок целиком» в один документ проще и совпадает с моделью хранения в SQLite.

## Decisions

**1. Весь SDK за модулем `src/shared/api/firebase.api.ts`.** Модуль читает четыре переменные `process.env.EXPO_PUBLIC_FIREBASE_*` (каждая обращением по полному имени: Metro подставляет значения только так), лениво создаёт приложение, `initializeAuth` с `getReactNativePersistence(AsyncStorage)` и Firestore при первом обращении и экспортирует: `isCloudConfigured()`, `watchCloudUser(callback)`, `signInWithEmail`, `signUpWithEmail`, `signOutCloud`, `writeBackupDocument(uid, data)`, `readBackupDocument(uid)`. Остальной код SDK не импортирует, тесты подменяют этот модуль (скилл `testing`: «Firebase — моком своего модуля из `src/shared/api`»). Чтение копии идёт с сервера (`getDocFromServer`), чтобы кеш SDK не подменил свежую копию; запись — `setDoc` с `serverTimestamp()` в `savedAt`. Каждая операция с Firestore обёрнута таймаутом 15 секунд (`Promise.race`), по истечении бросается ошибка с кодом `cloud/timeout`. Альтернатива «положиться на ошибки SDK» отвергнута: по документации `setDoc` без связи не завершается, кнопка зависла бы. Отсутствие ключей — `isCloudConfigured() === false`, SDK не загружается и не инициализируется. Версию SDK и правильность импортов (`firebase/app`, `firebase/auth`, `firebase/firestore`, `getReactNativePersistence` под условием `react-native`) при реализации сверяют с документацией установленной версии и типами пакета.

**2. Слайс `src/features/cloud-backup`.** Состояние входа и действия нужны двум страницам (`login` и `settings`), которым нельзя импортировать друг друга, поэтому это фича (правило «слайс заводим, когда код нужен в нескольких местах»). Публичный API: `useCloudStore`, `startCloudSession`, `signIn`, `signUp`, `signOut`, `saveBackup`, `restoreBackup`, `describeCloudError`. Остров облака и форма входа — компоненты страниц: каждый нужен одной странице.

**3. Стор `cloud.store.ts` без `persist`.** Поля: `status` (`'unconfigured' | 'checking' | 'guest' | 'signedIn'`), `uid`, `email`, `backup` (`{ state: 'unknown' | 'none' | 'ready' | 'offline', savedAt, paymentCount }`). Начальный статус `checking`, или `unconfigured` без ключей. Сессию хранит сам Firebase Auth (AsyncStorage), стор лишь отражает её, поэтому дублировать в `persist` нечего. `startCloudSession()` вызывается один раз из эффекта в `AppProviders` (синхронизация с внешней системой допустима для эффекта); подписка `watchCloudUser` обновляет стор, при появлении пользователя читает сведения о копии. Сплэш на это не ждёт. Альтернатива «хук с локальным состоянием в каждой странице» отвергнута: две подписки и расхождение состояния между экранами.

**4. Один документ `users/{uid}`, формат версии 1.** `{ version: 1, savedAt, payments, archived, history }`, элементы — поля `Payment` и `IPaymentHistoryEntry`, как есть. `buildBackupDocument(snapshot)` и `parseBackupDocument(raw)` — чистые функции в `lib/backup.utils.ts`; разбор — zod-схема в `model/backup.schema.ts` с теми же списками значений, что `payment.types.ts`, плюс правила: название не пустое, сумма больше нуля, идентификаторы платежей (активных и архивных вместе) уникальны. Любая ошибка схемы — «копия повреждена» целиком (частичное восстановление данных из повреждённого документа хуже отказа), кроме истории без платежа: её отбрасываем, как это делает `rowsToSnapshot` при чтении базы, чтобы поведение совпадало. `savedAt` в разборе — `Timestamp`, но `firebase.api` отдаёт его уже как `Date`, чтобы схема не зависела от SDK. Схема документа — решение из анализа кода, а не требование пользователя.

**5. Замена данных стора — действие `restoreSnapshot(snapshot)` в `usePaymentStore`.** Одним `set` заменяет `payments`, `archived`, `history`; подписка из `payment.persistence.ts` запишет их в SQLite. Тип снимка публикуется из `@/entities/payment` как `IPaymentSnapshot` (слайс `@x` не нужен: фича стоит выше сущности). Сохранение читает стор через `usePaymentStore.getState()`. Альтернатива `usePaymentStore.setState(...)` напрямую из фичи отвергнута скиллом `zustand-store` (действия называются по смыслу). Стор не проверяет данные: ответственность за них у `parseBackupDocument`.

**6. Порядок восстановления: читаем, проверяем, подтверждаем, заменяем.** `restoreBackup(deps)` возвращает результат `{ kind: 'restored' | 'none' | 'cancelled' | 'corrupt' | 'offline' | 'error' }`. Подтверждение — функция `confirm`, которую передаёт UI (на `Alert.alert`), так логика без рендера проверяется тестом. Сохранение пустого набора использует тот же приём. Данные стора меняются только после `confirm` и только на успешно разобранной копии, поэтому при любой ошибке телефон не меняется (partial failure невозможен: замена — один `set`). Пока операция идёт, UI держит флаг `useRef` (скилл `forms`) и состояние ожидания.

**7. Ошибки: `describeCloudError(error)`.** Чистая функция превращает код ошибки (`auth/invalid-credential`, `auth/wrong-password`, `auth/user-not-found`, `auth/email-already-in-use`, `auth/weak-password`, `auth/invalid-email`, `auth/network-request-failed`, `auth/too-many-requests`, Firestore `unavailable` и `cloud/timeout`) в русский текст; неизвестное — общий. Сообщения `auth/user-not-found` и `wrong-password` сводятся к одному, как делает Firebase при включённой защите перебора email. Тексты русские в коде до шага 12.

**8. Форма входа.** `loginForm.schema.ts` (zod: `email` — `trim`, не пусто, `.email()`; `password` — от 6 символов; режим не часть схемы) и хук `useLoginForm.hook.ts`: react-hook-form, `Controller`, `mode: 'onSubmit'`, `reValidateMode: 'onChange'`, ошибка сервера в `useState` и показывается над кнопкой с `role='alert'`. Экран закрывается `router.back()` после успеха. Режим «Вход / Регистрация» — `SegmentedControl`, значение в `useState` (скилл `forms` относит к полям формы только поля данных; режим меняет действие, а не данные). Показ пароля — `accessory` у `TextField` с `IconButton`.

**9. Документация и конфиг окружения.** `.env.example` с четырьмя ключами и пустыми значениями, `docs/firebase-setup.md` (создание проекта, веб-приложение, Email/Password, Firestore в тестовом регионе, правила, где взять значения, перезапуск Metro с `--clear` после правки `.env`). Правила Firestore: `match /users/{uid} { allow read, write: if request.auth != null && request.auth.uid == uid; }`. Применить их может только пользователь.

## Risks / Trade-offs

- [Metro и Firebase в Expo Go: пакет может не разрешиться или Auth сообщит «component not registered»] → после установки пакета агент запускает `npx expo export --platform android`; при ошибке разрешения правит `metro.config.js` по документации Expo SDK 58 и записывает решение в `PLAN.md`. Реальный запуск проверяет пользователь.
- [Запись без связи не завершается, оборванная по таймауту запись может позже дойти до сервера] → таймаут 15 секунд и сообщение; побочный эффект безвреден (копия просто обновится), но время «последней копии» на экране обновится только после следующего чтения.
- [Сохранение пустого набора стирает облачную копию] → подтверждение (допущение в `proposal.md`).
- [Замена данных стёрла локальные несохранённые платежи] → подтверждение с датой и числом платежей в копии, другого отката нет (цель: «без слияния»).
- [Записи, добавленные шагами 14–16 (id события календаря, пути фото и аудио), потеряются при восстановлении, если они уйдут в тот же снимок] → зона шагов 14–16: они решают, что делать с локальными полями при замене; здесь поля, которых нет в `Payment`, не закладываются.
- [Лимит документа 1 МиБ] → для учебного набора платежей достаточно, при превышении Firestore вернёт ошибку и пользователь увидит общее сообщение.
- [Тесты не запускают SDK] → поведение Auth и Firestore проверяет только пользователь на телефоне (критерии 7–10).

## Open Questions

Нет.
