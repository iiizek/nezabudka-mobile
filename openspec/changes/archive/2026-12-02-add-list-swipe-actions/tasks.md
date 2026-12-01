# Tasks

## 1. Сверка API

- [x] 1.1 Свериться с типами в `node_modules` и документацией SDK 58: `ReanimatedSwipeable` (путь импорта, `renderLeftActions`, `renderRightActions`, `onSwipeableOpen` и какому свайпу соответствует `SwipeDirection`, `ref.close()`), `GestureHandlerRootView`, `useFocusEffect` в `expo-router`, `RefreshControl`, `Alert.alert` с `onDismiss`; проверить пробным импортом и `npm run typecheck`, затем убрать пробный код (решения 5–8 из design)

## 2. Сдвиг срока на период

- [x] 2.1 В `src/entities/payment/lib/payment-dates.utils.ts` добавить `shiftDueByPeriod(due, repeat)` (неделя, месяц с ограничением дня длиной месяца, год, `once` без изменений), экспортировать через `src/entities/payment/index.ts`; в `payment-dates.utils.test.ts` проверить: 31 января 2027 → 28 февраля, 31 января 2028 → 29 февраля, 29 февраля 2028 + год → 28 февраля 2029, 28 декабря + неделя → 4 января, 22 ноября + месяц → 22 декабря, `once` не меняет срок; проверить `npm test -- src/entities/payment` и `npm run typecheck` (спека `payment-payoff`, решение 3)

## 3. Стор: оплата, отмена, удаление

- [x] 3.1 В `payment.types.ts` добавить тип `IPaymentHistoryEntry`, в `payment.store.ts` поля `history` и `archived` (в `initialPaymentState` пустые) и действия `markPaid(id, today)`, `undoPaid(entryId)`, `deletePayment(id)` по решениям 1, 2 и 4 из design; экспортировать типы через `index.ts`; в `payment.store.test.ts` проверить: оплату месячного платежа (срок, запись истории с `previousDue`, сумма и валюта не изменились), разового (архив, нет в списке), неизвестного платежа (ничего не меняется), отмену месячного и разового, повторную отмену и неизвестную запись, две оплаты подряд с отменой последней, удаление платежа с двумя записями истории без влияния на остальные, неизвестный id; проверить `npm test -- src/entities/payment`, `npm run lint:fsd`, `npm run typecheck` (спека `payment-payoff`)

## 4. Зона влияния: сдвиг срока и список

- [x] 4.1 В `src/_pages/payments/lib/payments.utils.ts` добавить чистую функцию текста плашки («{Название} оплачена. Следующий платёж {дата}» и вариант для разового платежа); в `payments.utils.test.ts` на зафиксированной дате проверить: оплаченный платёж со сроком 22 ноября после сдвига оказывается в секции «Декабрь», заголовок и сумма секций пересчитаны, платёж уходит из фильтра «Просрочено», тексты плашки обоих вариантов; проверить `npm test -- src/_pages/payments` (спеки `list-swipe-actions`, зона влияния из решения 3)

## 5. Экран «Платежи»

- [x] 5.1 В `src/_app/bootstrap/AppProviders.tsx` обернуть дерево в `GestureHandlerRootView` со стилем `flex: 1`; проверить `npm run lint`, `npm run typecheck`, поиском по `src`, что обёртка одна (решение 5)
- [x] 5.2 Создать в `src/_pages/payments/ui` `PaymentSwipeRow.tsx` (`ReanimatedSwipeable` с подложками «Оплачено» цветом `paid` и «Удалить» цветом `overdue`, иконки Tabler и подписи, цвета и отступы только из темы, область не меньше 44×44, закрытие строки через ref) и `PaymentUndoSnack.tsx` (плашка с кнопкой «Отменить» не меньше 44×44, `role='status'`-подпись для диктора, цвет фона из токена `tooltip`); проверить `npm run lint`, `npm run typecheck` и поиском hex-цветов вне `tokens.ts` (спеки `list-swipe-actions`, решения 5 и 7)
- [x] 5.3 Подключить в `PaymentsPage.tsx`: `PaymentSwipeRow` в `renderItem` с оплатой через `markPaid` и подтверждением удаления через `Alert.alert`, состояние плашки с автоскрытием через 6 секунд (таймер очищается), сбросом через `useFocusEffect` и при удалении того же платежа, `RefreshControl` с защитой от повторного запуска и очисткой таймера; удалить из `PaymentsPage` прямой `PaymentCard` без обёртки; проверить `npm run lint`, `npm run typecheck`, `npm test -- src/_pages/payments` и поиском по `src`, что `Alert.alert` вызывается один раз, а `PaymentCard` рендерится только внутри `PaymentSwipeRow` (спеки `list-swipe-actions`, решения 6–9)

## 6. Документация и итоговая проверка

- [x] 6.1 В `PLAN.md` уточнить шаг 6 (свайпы, плашка «Отменить», история и архив в сторе, подтверждение через `Alert`, pull-to-refresh пересчитывает статусы), в скилле `zustand-store` отметить новые действия стора платежей, если скилл их перечисляет; проверить поиском, что упомянутые в тексте пути, имена и команды существуют
- [x] 6.2 Прогнать `npm run lint`, `npm run typecheck`, `npm test` без ошибок, просмотреть добавленные комментарии по правилам `AGENTS.md`, поиском убедиться, что цветов вне `tokens.ts` нет
