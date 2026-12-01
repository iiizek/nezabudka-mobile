# Tasks

## 1. Сверка API

- [x] 1.1 Свериться с типами `react-native` в `node_modules` (`SectionList`: `sections`, `renderSectionHeader`, `stickySectionHeadersEnabled`, `ListHeaderComponent`, `ListEmptyComponent`, `ItemSeparatorComponent`, `SectionListData`) и с документацией SDK 58 по `react-native-svg` (`Svg`, `Circle`); подтвердить поиском по типам, что все имена экспортируются; проверить `npm run typecheck` на пробном импорте, который затем используется в задачах 4.x

## 2. Суммы, группировка и фильтр

- [x] 2.1 В `src/entities/payment/lib/payment-totals.utils.ts` выделить `sumByCurrency(payments)` и вызвать её из `getMonthTotals`; экспортировать через `src/entities/payment/index.ts`; в `payment-totals.utils.test.ts` добавить тест `sumByCurrency` (0,1 + 0,2 равно 0,3, порядок RUB, USD, EUR, валюта без платежей отсутствует, пустой список); проверить `npm test -- src/entities/payment` (существующие тесты `getMonthTotals` проходят без правок), `npm run lint:fsd` и `npm run typecheck`
- [x] 2.2 В `src/_pages/payments/lib/payments.utils.ts` добавить `filterPayments`, `countByFilter`, `groupPaymentsByMonth` и тип `PaymentFilter`; в `payments.utils.test.ts` на зафиксированной дате (`jest.useFakeTimers().setSystemTime`) написать тесты: границы «скоро» (сегодня и +7 включены, +8 и вчера нет), «просрочено», счётчики по всем платежам, секции по возрастанию месяца с сортировкой внутри, стык лет с годом в заголовке, платёж прошлого месяца, секция без платежей при фильтре не создаётся, сумма секции по валютам через « · » и только по отфильтрованным платежам (зона влияния: фильтр и группировка вместе); проверить `npm test -- src/_pages/payments`

## 3. Стор

- [x] 3.1 В `src/entities/payment/model/payment.store.ts` добавить действие `loadDemoPayments`, заменяющее платежи на `createDemoPayments(new Date())`; в `payment.store.test.ts` проверить: после опустошения стора вызов даёт шесть платежей с тремя статусами по `getPaymentStatus`, повторный вызов не создаёт дубликатов; проверить `npm test -- src/entities/payment` и `npm run typecheck`

## 4. Экран «Платежи»

- [x] 4.1 В `src/shared/ui/button/Button.tsx` добавить проп `variant: 'primary' | 'secondary'` (по умолчанию `primary`): `secondary` с фоном `hover` и подписью `ink`; существующие вызовы не меняются; проверить `npm run lint`, `npm run typecheck`, поиском использований `Button` в `src` и поиском hex-цветов вне `tokens.ts`
- [x] 4.2 Создать в `src/_pages/payments/ui` компоненты `PaymentsSectionHeader.tsx` (месяц и сумма), `PaymentsFilter.tsx` (`SegmentedControl` с подписями «Все N», «Скоро N», «Просрочено N» и `accessibilityLabel` с числом платежей) и `PaymentsEmpty.tsx` (знак-незабудка из `react-native-svg` цветами `primary` и `soon`, заголовок, подсказка, кнопки «Добавить платёж» через `Link asChild` на `/payment/new` и «Заполнить демо-данными» с `loadDemoPayments`); цвета и отступы только из темы; проверить `npm run lint`, `npm run typecheck` и поиском hex-цветов вне `tokens.ts`
- [x] 4.3 Переписать `PaymentsPage.tsx`: `SectionList` по `groupPaymentsByMonth`, `ListHeaderComponent` с `MonthSummary` и фильтром, `ListEmptyComponent` «В этом фильтре платежей нет», при пустом сторе — остров `PaymentsEmpty` вместо фильтра и списка; фильтр в `useState`, производные данные считаются в рендере, переход на `/payment/[id]` и кнопка «+» сохраняются; убрать комментарий о временном списке; проверить `npm run lint`, `npm run typecheck`, `npm test -- src/_pages/payments` и поиском по `src`, что `ScrollView` со списком карточек и комментария «заменят секции» в `PaymentsPage.tsx` не осталось

## 5. Документация и итоговая проверка

- [x] 5.1 В `PLAN.md` уточнить шаг 5 (заголовки секций с суммами, фильтр со счётчиками в подписи, пустое состояние с кнопкой демо-данных через `loadDemoPayments`, на старте до шага 9 остаются демо-данные), в скилл `ui-theme` добавить вариант `secondary` у `Button`; проверить поиском, что упомянутые в тексте пути, имена и команды существуют
- [x] 5.2 Прогнать `npm run lint`, `npm run typecheck`, `npm test` без ошибок, просмотреть добавленные комментарии по правилам `AGENTS.md`
