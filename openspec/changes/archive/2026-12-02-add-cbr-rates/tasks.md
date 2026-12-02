# Tasks

## 1. Клиент курсов ЦБ

- [x] 1.1 Создать `src/shared/api/rates.api.ts`: `parseCbrRates` (курс единицы с номиналом, предыдущее значение, дата `ГГГГ-ММ-ДД`, строгая проверка USD и EUR) и `fetchCbrRates` с обрывом через 10 секунд. Рядом тест `rates.api.test.ts` на образце ответа: обычный ответ, номинал 10, нет евро, нулевое и нечисловое значение, ошибка HTTP и обрыв по времени (подмена `global.fetch`, фейковые таймеры). Проверка: `npm test -- src/shared/api`.

## 2. База: миграция и общее подключение

- [x] 2.1 Добавить в конец `migrations` миграцию №2 с таблицей `cbr_rates` (`code`, `value`, `previous`, `rate_date`); предыдущие миграции не менять. Проверка: `npm test -- src/shared/db/migrations.test.ts` проходит, поиском по коду видно, что в массиве ровно две миграции и первая не изменилась (`git diff` по `migrations.ts` показывает только добавление).
- [x] 2.2 Сделать `openDatabase()` в `src/shared/db/database.ts` общим: один промис открытия, сброс при ошибке. Новый тест `database.test.ts` с подменой `expo-sqlite`: два вызова открывают файл один раз, после отклонённого открытия следующий вызов пробует снова. Проверка: `npm test -- src/shared/db` и `npm test -- src/entities/payment/model/payment.persistence.test.ts` (зона влияния: потребитель платежей).

## 3. Логика экрана «Итоги»

- [x] 3.1 Создать `src/_pages/totals/lib/totals.utils.ts`: пересчёт сумм в рубли по курсу (с признаком отсутствующего курса), прогноз на 6 месяцев (месяц 0 равен `getMonthTotals`, повторения по `shiftDueByPeriod`, архив не входит), подпись изменения курса и форматирование дат и сумм через `Intl`. Тест `totals.utils.test.ts` с фиксированным временем: итог 85 900 ₽ и 24,90 € при курсе 95,80 даёт 88 285; копейки без накопления ошибки; нет курса евро; ежемесячный, разовый, ежегодный, недельный в будущем месяце; стык декабрь–январь и 31 января; просрочка с прошлого месяца не входит в месяц 0; пустой список; рост, падение и «без изменений». Проверка: `npm test -- src/_pages/totals/lib`.
- [x] 3.2 Создать `src/_pages/totals/api/rates.repository.ts` (`loadRates`, `saveRates` с базой параметром, замена строк в одной транзакции, пропуск неверных строк, неполный кеш считается пустым) и тест `rates.repository.test.ts` на поддельной базе. Проверка: `npm test -- src/_pages/totals/api`.
- [x] 3.3 Создать `src/_pages/totals/model/rates.loader.ts`: запрос, запись в кеш, откат к кешу, итог `{ rates, source }`. Тест `rates.loader.test.ts`: сеть успешна и записана; сеть упала, кеш есть; сеть упала, кеша нет; запись упала, курс всё равно возвращён; чтение кеша упало. Проверка: `npm test -- src/_pages/totals/model`.
- [x] 3.4 Создать хук `src/_pages/totals/lib/hooks/useRates.hook.ts`: состояние `rates`, `source`, `loading`, запрос на фокусе вкладки и по `refresh`, защита от второго запроса, игнор ответа после ухода экрана. Базу открывать через `openDatabase()`; ошибка открытия приравнивается к пустому кешу. Проверка: `npm run typecheck` и `npm run lint:fsd`.

## 4. Экран «Итоги»

- [x] 4.1 Собрать острова по макету в `src/_pages/totals/ui`: `RatesBanner` (нет сети, сохранённый курс или курсов нет), `MonthTotalsCard` (итог «≈ N ₽», подпись курса, строки RUB, USD, EUR, подсказка при отсутствии нужного курса), `RatesCard`. Цвета, отступы и шрифты только из темы, иконки `IconRefresh` и `IconWifiOff`. Проверка: `npm run typecheck`, `npm run lint`; поиском по `src/_pages/totals` нет `#`-цветов и чисел-цветов.
- [x] 4.2 Добавить `ForecastCard` и `ForecastBar` с ростом высоты через Reanimated и мгновенной конечной высотой при `useReducedMotion()`. Проверка: `npm run typecheck`, `npm run lint`; поиском по `ForecastBar.tsx` видно использование `useReducedMotion`.
- [x] 4.3 Заменить заглушку в `TotalsPage.tsx`: `ScreenHeader` с кнопкой «Обновить курсы» (состояние ожидания, `accessibilityLabel`), прокручиваемый экран, данные из `usePaymentStore` и `useRates`. Публичный API `src/_pages/totals/index.ts` не меняется. Проверка: `npm run lint`, `npm run typecheck`, `npm test -- src/_pages/totals`.

## 5. Документация

- [x] 5.1 Обновить `PLAN.md`: шаг 10 и «Решения для шагов 3–17» (адрес и формат ответа, таблица `cbr_rates`, обновление при фокусе и по кнопке, правило первого столбика, подсказка без курса). Проверка: поиском убедиться, что упомянутые пути (`src/shared/api/rates.api.ts`, `src/_pages/totals`) существуют.
- [x] 5.2 Обновить скилл `.agents/skills/sqlite-storage/SKILL.md` (таблица `cbr_rates`, общее подключение `openDatabase()`, где лежит репозиторий курсов) и, если описание изменилось, `AGENTS.md`. Проверка: поиском убедиться, что названные в тексте файлы и функции существуют.

## 6. Итоговая проверка

- [x] 6.1 Прогнать `npm run lint`, `npm run typecheck` и `npm test -- src/shared src/_pages/totals src/entities/payment`; затем `OPENSPEC_TELEMETRY=0 openspec validate add-cbr-rates --strict`. Все команды без ошибок.
