# Tasks

## 1. Зависимость и справка по API

- [x] 1.1 Установить `npx expo install expo-linear-gradient`; свериться с документацией SDK 58 по `LinearGradient` (`start`, `end`, `colors`) и с документацией Reanimated 4.7 по `useAnimatedReaction`, переносу значения на JS-поток (`scheduleOnRN` или `runOnJS`), `withTiming`, `FadeInDown` и `useReducedMotion`; проверить `npx expo-doctor` и `npm run typecheck`

## 2. Токены темы

- [x] 2.1 В `src/shared/ui/theme/tokens.ts` добавить роли `heroStart`, `heroMid`, `heroEnd`, `heroInk`, `heroInk2` в обе схемы (значения из макета), токен `duration` (`fast`, `base`, `slow`) в общий набор темы и роль типографики `heroAmount`; проверить `npm run lint`, `npm run typecheck` и поиском по `src`, что тип `Theme` содержит `duration`, а тёмная схема не пропустила ни одной новой роли

## 3. Сумма просроченных платежей

- [x] 3.1 Добавить в `src/entities/payment/lib/payment-totals.utils.ts` функцию `getOverdueTotals(payments, today)` на основе `getPaymentStatus`, экспортировать из `index.ts`; дописать `payment-totals.utils.test.ts` (просрочка прошлого месяца входит, срок сегодня не входит, две валюты в порядке рубли-доллары-евро, копейки, пустой результат при отсутствии просроченных, время зафиксировано `setSystemTime`); проверить `npm test -- src/entities/payment`, `npm run lint:fsd` и `npm run typecheck`

## 4. Остров с градиентом и счётчиком

- [x] 4.1 Создать `src/_pages/payments/ui/AnimatedAmount.tsx`: сумма одной валюты, счёт от нуля при монтировании и от показанного значения при смене, `duration.slow`, точный итог в конце, русский формат через `Intl`, без анимации при `useReducedMotion()`, подпись для диктора с итогом; проверить `npm run lint` и `npm run typecheck`
- [x] 4.2 Переписать `MonthSummary.tsx`: заливка `LinearGradient` на ролях `hero*`, суммы через `AnimatedAmount` с `key` по валюте, плашка «Просрочено …» (фон `overdue`, иконка `IconAlertCircleFilled`, подпись для диктора) или текст «Просроченных нет», новый проп с суммами просрочки; в `PaymentsPage` передать результат `getOverdueTotals` в обеих ветках (список и пустое состояние); проверить `npm run lint`, `npm run typecheck` и поиском по `src`, что в `MonthSummary` нет hex-цветов и числовых длительностей

## 5. Появление карточек

- [x] 5.1 Создать `src/_pages/payments/ui/PaymentCardAppear.tsx` (обёртка `Animated.View` с `entering` из `FadeInDown`, `duration.base`, задержка по индексу с ограничением, без анимации при `useReducedMotion()` или закрытом окне) и подключить в `renderItem` снаружи `PaymentSwipeRow`; в `PaymentsPage` добавить состояние окна появления, закрываемое таймером с очисткой в эффекте; проверить `npm run lint`, `npm run typecheck`, `npm test -- src/_pages/payments src/entities/payment` (существующие тесты стора и утилит остаются зелёными)

## 6. Документация и итоговая проверка

- [x] 6.1 В `PLAN.md` (шаг 8) и в скилле `ui-theme` (раздел «Анимации» и абзац про градиент) описать итог: роли `hero*`, `duration`, `AnimatedAmount`, `PaymentCardAppear`, окно появления; проверить поиском по тексту, что упомянутые пути и имена существуют в `src`
- [x] 6.2 Прогнать `npm run lint`, `npm run typecheck`, `npm test`, `npx expo-doctor` без ошибок, просмотреть добавленные комментарии по правилам `AGENTS.md`
