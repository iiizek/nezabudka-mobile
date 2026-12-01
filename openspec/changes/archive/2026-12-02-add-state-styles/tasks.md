# Tasks

## 1. Токены и нажатие

- [x] 1.1 В `src/shared/ui/theme/tokens.ts` добавить `opacity.pressed` (0.85) и `border` (`ring` 2, `card` 1.5), включить их в `Theme` и общий набор `shared`; проверить `npm run typecheck`
- [x] 1.2 Перевести `Button`, `IconButton` и `TabBarItem` на функцию `style={({ pressed }) => [...]}`: основная кнопка и основная кнопка-иконка при нажатии получают `opacity.pressed`, кнопка-иконка без фона и неактивная вкладка — фон `hover`, текущая вкладка не меняется; порядок `{...props}` перед `style` сохранить; проверить `npm run lint`, `npm run typecheck` и поиском, что `Button` и `IconButton` используются только внутри `Link asChild` и обычных обработчиков без передачи своего `style`

## 2. Статус платежа

- [x] 2.1 Создать слайс `src/entities/payment` с `model/payment.types.ts` (`Currency`) и `lib/payment-status.utils.ts`: `getPaymentStatus(due, today)` по календарным дням (вид статуса и число дней со знаком), `formatPaymentStatus` с подписью и склонением «день / дня / дней» через неразрывный пробел; публичный API в `index.ts`; проверить `npm run typecheck` и `npm run lint:fsd`
- [x] 2.2 Написать `lib/payment-status.utils.test.ts` на зафиксированной дате: границы вчера / сегодня / через 7 / через 8 дней, срок сегодня в 23:59 при «сейчас» 00:01 (не просрочен), стык месяцев и лет, переход на летнее время в таймзоне теста, склонение 1, 2, 5, 11, 21 день и «Сегодня»; проверить `npm test -- src/entities/payment`

## 3. Карточка платежа

- [x] 3.1 Создать `ui/payment-status.palette.ts` (роль темы для заливки, знака и текста статуса по виду статуса) и `ui/PaymentStatusBadge.tsx` (круг 18 с иконкой `IconExclamationMark` / `IconBell` / `IconClock` размером 12, прямые импорты Tabler); проверить `npm run lint` и `npm run typecheck`
- [x] 3.2 Создать `ui/PaymentCard.tsx`: название, сумма через `Intl.NumberFormat('ru-RU')`, значок и подпись статуса, дата срока, цвета суммы и подписи по статусу, обводка `border.card` цвета `overdue` только у просроченного, фон `hover` при нажатии, `accessibilityRole='button'` и `accessibilityLabel` из названия, суммы и подписи статуса, цифры с `tabular-nums`; экспортировать из `index.ts`; проверить `npm run lint`, `npm run typecheck` и поиском hex-цветов в `src` вне `tokens.ts` (ничего не найдено)

## 4. Поле ввода

- [x] 4.1 Создать `src/shared/ui/text-field` (`TextField.tsx`, `index.ts`): подпись, `TextInput` с фоном `inset`, радиусом `field`, высотой `size.field`, обводкой `border.ring` прозрачной / `focus` / `overdueInk` (ошибка важнее фокуса), собственное состояние фокуса с вызовом внешних `onFocus` / `onBlur`, строка ошибки с `IconAlertCircle` и `role='alert'`, `accessibilityLabel` поля равен подписи; проверить `npm run lint`, `npm run typecheck` и поиском hex-цветов

## 5. Образцы состояний на заглушках

- [x] 5.1 В `PaymentsPage` показать три `PaymentCard` со сроками вчера, через 3 и через 21 день от текущей даты, в `PaymentPage` — два `TextField` (в покое и с ошибкой «Введите название»); каждый образец отметить комментарием, что его заменяет шаг 5 (или 4); проверить `npm run lint`, `npm run typecheck` и поиском по коду, что комментарии-пометки на месте

## 6. Документация и итоговая проверка

- [x] 6.1 В `PLAN.md` перенести поле ввода из шага 4 в шаг 3 и дописать в шаг 3 карточку по статусу; в скилле `ui-theme` обновить состав кита (`TextField`, `PaymentCard` в `entities/payment`), токены `opacity` и `border` и правило приоритета ошибки над фокусом; проверить поиском, что упомянутые в тексте пути и имена существуют
- [x] 6.2 Прогнать `npm run lint`, `npm run typecheck`, `npm test` без ошибок
