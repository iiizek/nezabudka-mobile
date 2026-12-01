# Tasks

## 1. Зависимости и сверка API

- [x] 1.1 Поставить `zustand`, `react-hook-form`, `@hookform/resolvers`, `zod` через `npm install`, а `@react-native-community/datetimepicker` через `npx expo install`; сверить с документацией резолвера, как импортировать zod-схему для установленной версии `zod`; проверить `npm ls zod`, `npm run lint` (в частности `expo lint` и `steiger`), `npm run typecheck` и `npx expo-doctor`, при конфликте версий zod закрепить версию в `package.json`
- [x] 1.2 Свериться с документацией SDK 58 и типами пакета в `node_modules` по `expo-router` (`router.back`, `useLocalSearchParams`, `Link asChild`) и `react-native` (`KeyboardAvoidingView` на Android): записать в комментарий задачи расхождения с описанным в design, если они есть; проверить поиском по типам пакета, что используемые имена экспортируются
- [x] 1.3 Свериться с документацией библиотеки `@react-native-community/datetimepicker` 9.2.1 (`DateTimePickerAndroid.open`, свойства `DateTimePicker` для iOS): подтвердить сигнатуры по типам пакета в `node_modules`; проверить `npm run typecheck` на пробном импорте, который затем используется в задаче 5.2

## 2. Даты, итоги, демо-данные и сортировка

- [x] 2.1 В `src/entities/payment/model/payment.types.ts` добавить типы `Payment`, `PaymentRepeat`, `RemindDays` и в `lib/payment-dates.utils.ts` функции `parseDay` и `toDayString`; написать `payment-dates.utils.test.ts` (круговое преобразование при `TZ`, отличном от UTC, стык месяцев и лет, високосный день 29 февраля); проверить `npm test -- src/entities/payment` и `npm run typecheck`
- [x] 2.2 Создать `lib/payment-totals.utils.ts` (`getMonthTotals`) и `payment-totals.utils.test.ts` на зафиксированной дате: сумма по валютам, 0,1 + 0,2 равно 0,3, платёж другого месяца и последнего/первого дня соседнего месяца не входит, просрочка в этом месяце входит, валюта без платежей отсутствует, пустой список; проверить `npm test -- src/entities/payment`
- [x] 2.3 Создать `lib/payment-demo.utils.ts` (`createDemoPayments(today)`, шесть платежей по макету со сдвигами −2, +3, +4, +8, +9, +21 дней) и `lib/payment-sort.utils.ts` (`sortPaymentsByDue`, не меняет исходный массив); добавить в тесты проверку, что демо-данные дают все три статуса по `getPaymentStatus` и что сортировка идёт по сроку; проверить `npm test -- src/entities/payment`

## 3. Стор платежей

- [x] 3.1 Создать `model/payment.store.ts` по скиллу `zustand-store`: `payments`, `addPayment` (возвращает id), `updatePayment`, экспорт `initialPaymentState`, начальные данные из `createDemoPayments(new Date())`; обновить публичный API `src/entities/payment/index.ts` (стор, типы, функции из `lib`); проверить `npm run typecheck` и `npm run lint:fsd`
- [x] 3.2 Написать `payment.store.test.ts` со сбросом стора в `beforeEach`: добавление увеличивает число платежей на один и возвращает новый id; правка меняет значения записи, не создаёт копию и сохраняет id; правка несуществующего id не меняет список; вместе с `getMonthTotals` — после `updatePayment` с новым сроком другого месяца итог месяца уменьшается (комбинация стора и итога из зоны влияния); проверить `npm test -- src/entities/payment`

## 4. Кит: SegmentedControl, TextField

- [x] 4.1 Создать `src/shared/ui/segmented-control` (`SegmentedControl.tsx`, `index.ts`) по требованию «Сегментный переключатель»: дорожка `segTrack`, плашка `segActive`, высота варианта `size.touch`, роли `radiogroup`/`radio` с `checked`, подписи для диктора; цвета только из темы; проверить `npm run lint`, `npm run typecheck` и поиском hex-цветов вне `tokens.ts`
- [x] 4.2 В `TextField` добавить проп `accessory` (в одной строке с вводом) и многострочный режим (минимум две строки, рост по тексту); существующие вызовы без новых пропсов не меняются; проверить `npm run lint`, `npm run typecheck` и поиском использований `TextField` в `src`

## 5. Форма платежа

- [x] 5.1 Создать `src/_pages/payment/model/paymentForm.schema.ts` и `lib/paymentForm.utils.ts` (`parseAmount`) по требованию «Проверка названия и суммы»; написать `paymentForm.schema.test.ts`: пустое и из пробелов название, пустая сумма, `0`, `-5`, `abc`, `0,001`, `1500`, `1500,50`, `1 500.5` и неразрывный пробел, тип результата число; проверить `npm test -- src/_pages/payment`
- [x] 5.2 Создать `src/shared/ui/date-field` (`DateField.tsx`, `index.ts`) по требованию «Поле даты» с учётом сверки из 1.3: Android — императивный диалог, iOS — компонент, веб — только значение; отмена не меняет значение; проверить `npm run lint`, `npm run typecheck` и поиском hex-цветов вне `tokens.ts`
- [x] 5.3 Создать `lib/hooks/usePaymentForm.hook.ts`: начальные значения для нового и существующего платежа, `zodResolver`, `mode: 'onSubmit'`, `reValidateMode: 'onChange'`, сохранение через `addPayment`/`updatePayment`, `router.back()`, защита от двойного нажатия флагом в `useRef`; проверить `npm run typecheck` и `npm run lint`
- [x] 5.4 Переписать `PaymentPage` и вынести `ui/PaymentForm.tsx`: `key={id}`, поля через `Controller` (название, сумма с `accessory` валюты, дата, повтор, напоминание, заметка), `ScrollView` с `keyboardShouldPersistTaps='handled'` и `KeyboardAvoidingView`, `keyboardType='decimal-pad'` у суммы, `returnKeyType` и переход «Далее» на сумму, кнопка «Добавить платёж» / «Сохранить» вне прокрутки, заголовок «Новый платёж» / «Платёж», остров «Платёж не найден» для неизвестного id, временная ссылка «Фото чека» у существующего платежа с комментарием о том, что её заменит шаг 16; удалить образцы полей шага 3; проверить `npm run lint`, `npm run typecheck` и поиском по `src`, что образцов `defaultValue=''` нет

## 6. Экран «Платежи»

- [x] 6.1 Создать `src/_pages/payments/ui/MonthSummary.tsx` (остров «К оплате в этом месяце», суммы по валютам через `Intl.NumberFormat('ru-RU')`, число платежей с склонением, текст «В этом месяце платежей нет») и переписать `PaymentsPage`: селектор платежей, `getMonthTotals`, `sortPaymentsByDue`, карточки с переходом на `/payment/[id]`, кнопка «+» остаётся; удалить образцы карточек шага 3, оставить комментарий, что список заменит шаг 5; проверить `npm run lint`, `npm run typecheck`, поиском hex-цветов вне `tokens.ts` и поиском, что в `src/_pages/payments` нет `daysFromToday`

## 7. Документация и итоговая проверка

- [x] 7.1 В `PLAN.md` уточнить шаг 4 (поля формы, сумма «К оплате в этом месяце» над списком, `SegmentedControl` и `DateField` в ките, срок строкой `ГГГГ-ММ-ДД`), в скилле `ui-theme` добавить `SegmentedControl`, `DateField` и расширенный `TextField` в состав кита, в скилле `forms` убрать устаревшие упоминания, если они расходятся с реализацией; проверить поиском, что упомянутые в тексте пути, имена и команды существуют
- [x] 7.2 Прогнать `npm run lint`, `npm run typecheck`, `npm test` без ошибок и просмотреть добавленные комментарии по правилам `AGENTS.md`
