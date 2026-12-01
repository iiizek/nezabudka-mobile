# Design

## Context

Проверено по коду:

- `PaymentsPage` читает `payments` из `usePaymentStore`, считает `getMonthTotals(payments, new Date())` и рисует `MonthSummary` и `PaymentCard` внутри `ScrollView` с отсортированным `sortPaymentsByDue` списком; кнопка «+» — `Link asChild` на `/payment/new` (`src/_pages/payments/ui/PaymentsPage.tsx`).
- `PaymentCard` принимает `name`, `amount`, `currency`, `due: Date` и сама считает статус от `new Date()` (`PaymentCard.tsx`); статус вычисляет `getPaymentStatus(due, today)` по календарным дням, `soon` — от 0 до 7 включительно (`payment-status.utils.ts`, тест `payment-status.utils.test.ts`).
- `getMonthTotals` считает суммы по валютам в центах, порядок `RUB, USD, EUR`, и сразу фильтрует по месяцу `today` (`payment-totals.utils.ts`, тест `payment-totals.utils.test.ts`). Отдельной суммы по произвольному набору платежей нет.
- Срок хранится строкой `ГГГГ-ММ-ДД`; месяц платежа берётся как `due.slice(0, 7)` (так уже делает `getMonthTotals`); строки сравниваются лексикографически (`sortPaymentsByDue`).
- Стор `payment.store.ts` содержит `payments`, `addPayment`, `updatePayment`, начальное состояние `initialPaymentState` с `createDemoPayments(new Date())`; тест сбрасывает стор через `setState(initialPaymentState)`.
- `SegmentedControl` принимает `label`, `options` (значение, подпись, подпись диктора), `value`, `onChange`; значков-счётчиков нет (`SegmentedControl.tsx`).
- `Button` — только основная кнопка (голубая); варианта «вторая кнопка» нет (`Button.tsx`). Токен `hover` в теме есть (используется в `PaymentCard`).
- Компонента-знака незабудки в `src` нет; есть файлы в `assets/brand` (иконка и сплэш). `react-native-svg` уже используется иконками (`src/shared/ui/icons/Icon.tsx`).
- Тестов страницы `PaymentsPage` нет; логика экрана лежит в `payments.utils.ts` (`formatPaymentCount`) и покрыта тестом `payments.utils.test.ts`.

Макет (`docs/mockup/Main.dc.html`, `renderVals()`): заголовок секции — месяц и сумма через « · » справа, фильтр с тремя вариантами и счётчиками, пустой остров со знаком, заголовком, подсказкой и двумя кнопками, строка «В этом фильтре платежей нет».

## Goals / Non-Goals

**Goals:**
- Группировку, фильтр и подписи считают чистые функции с тестами; компонент только рисует.
- Один пункт требований: `SectionList` по месяцам.

**Non-Goals:**
- Всё из «Не-цели» proposal: свайпы, refresh, градиент, анимации, вложения, БД.

## Decisions

### Чистые функции списка в странице

В `src/_pages/payments/lib/payments.utils.ts` (код нужен только странице, слайс не заводим):

- `filterPayments(payments, filter, today)` — `filter` это `'all' | 'soon' | 'overdue'`; статус берётся из `getPaymentStatus(parseDay(due), today)`, а не пересчитывается заново, чтобы границы совпадали со спекой `payment-status`.
- `countByFilter(payments, today)` — три числа для подписей фильтра.
- `groupPaymentsByMonth(payments, today)` — секции `{ key: 'ГГГГ-ММ', title, sum, data }`: сортировка `sortPaymentsByDue`, группировка по `due.slice(0, 7)`, заголовок из `Intl.DateTimeFormat('ru-RU', { month: 'long' })` с заглавной буквой и годом, если он не равен году `today`. Сумма секции — `sumByCurrency(data)`.

`today` передаётся параметром, чтобы тесты фиксировали дату, а страница на каждом рендере берёт `new Date()` (так же, как `PaymentCard` и `MonthSummary`).

### Сумма по валютам из `entities/payment`

`getMonthTotals` делится на две функции: `sumByCurrency(payments): ICurrencyTotal[]` (суммы в центах, порядок валют `RUB, USD, EUR`) и сам `getMonthTotals`, который отбирает платежи месяца и вызывает `sumByCurrency`. `sumByCurrency` экспортируется через `index.ts` слайса. Альтернатива «скопировать расчёт в страницу» отвергнута: правило о копейках должно быть в одном месте. Зона влияния: `getMonthTotals` меняет реализацию, поэтому его существующий тест должен остаться зелёным без правок, а для `sumByCurrency` добавляется отдельный тест.

Строка суммы секции собирается в `payments.utils.ts` через `Intl.NumberFormat('ru-RU', { style: 'currency', currency })`, значения склеиваются через « · » — так же, как остров месяца формирует суммы.

### `SectionList` и шапка

`SectionList` из `react-native` с `sections` из `groupPaymentsByMonth`, `keyExtractor` по `id`, `renderItem` — `PaymentCard` (как сейчас, с переходом на `/payment/[id]`), `renderSectionHeader` — новый `PaymentsSectionHeader` (месяц слева, сумма справа, стиль `captionBold` и цвет `ink3` из темы). `stickySectionHeadersEnabled={false}`: прилипающий заголовок на островном холсте перекрывал бы карточки без фона. `ListHeaderComponent` — `MonthSummary` и фильтр, `ListEmptyComponent` — строка «В этом фильтре платежей нет». Промежутки между карточками дают `ItemSeparatorComponent` и отступы заголовка секции из `space`; `gap` в `contentContainerStyle` не используется, потому что строки `SectionList` рендерятся не одним контейнером (проверяется на телефоне). Полей ввода на экране нет, поэтому `keyboardShouldPersistTaps` не нужен.

Фильтр — `useState<PaymentFilter>('all')` в странице. Альтернатива «хранить фильтр в сторе» отвергнута: фильтр нужен одному экрану, не переживает перезапуск и не участвует в других шагах.

Производные данные (`counts`, `sections`) считаются прямо в рендере без `useMemo`: `today` создаётся на каждом рендере, а мемоизация по `today` бессмысленна и даёт предупреждения `exhaustive-deps`; платежей десятки, пересчёт дёшев. Риск: на границе полуночи при открытом экране статусы не пересчитаются до следующего рендера. Это то же поведение, что у `PaymentCard` и `MonthSummary`, поэтому отдельный таймер не добавляется.

### Пустые состояния

- Список платежей пуст (`payments.length === 0`): остров `PaymentsEmpty` со знаком, заголовком «Платежей пока нет», подсказкой и двумя кнопками; фильтр и `SectionList` не показываются, `MonthSummary` остаётся. Реализация — `ScrollView` без `SectionList`, чтобы не держать пустую виртуализацию.
- Платежи есть, но фильтр ничего не показал: `SectionList` с пустыми `sections` и `ListEmptyComponent`.

Знак-незабудка рисуется в `PaymentsEmpty` через `react-native-svg` из пяти кругов лепестков цвета `primary` и круга сердцевины цвета `soon` по геометрии макета; hex-цветов в компоненте нет. Файл `assets/brand` не импортируется: SVG-ассеты в приложении как компоненты не подключены, а ради одного знака трансформер не добавляется.

### Кнопка «второго уровня»

Кнопка «Заполнить демо-данными» на макете без голубого фона. В `Button` добавляется необязательный проп `variant: 'primary' | 'secondary'` (по умолчанию `primary`, существующие вызовы не меняются); `secondary` — фон `hover`, подпись цветом `ink`. Альтернатива «сделать обе кнопки голубыми» отвергнута: на макете главное действие одно. Решение принято по макету, а не по прямому требованию пользователя.

### Демо-данные из пустого состояния

Действие стора `loadDemoPayments()` делает `set({ payments: createDemoPayments(new Date()) })`: заменяет, а не добавляет, поэтому повторный вызов не дублирует записи (идентификаторы демо-платежей фиксированные). Кнопка скрыта при непустом списке, но защита от двойного нажатия получается сама собой: второй вызов записывает те же шесть платежей. Начальное состояние стора не меняется (на старте остаются демо-данные шага 4), его изменит шаг 9.

### Заголовок экрана и документация

В `PLAN.md` шаг 5 уточняется: фильтр со счётчиками в подписи, суммы в заголовках секций, кнопка `loadDemoPayments`. Скилл `ui-theme` дополняется вариантом `secondary` у `Button`.

## Risks / Trade-offs

- **Производительность списка.** Платежей в приложении десятки, `SectionList` виртуализирован, пересчёт групп на каждое изменение `payments` или фильтра дёшев. Мемоизация карточек не нужна.
- **Stale state.** Статусы зависят от «сегодня», поэтому после полуночи при открытом приложении они обновятся при следующем рендере (см. выше). Принято.
- **Недостижимое пустое состояние.** До шага 6 экран пустого списка нельзя вызвать из интерфейса; риск скрытой поломки снижается тем, что логику кнопки проверяет тест стора, а раскладку пользователь проверит после шага 6.
