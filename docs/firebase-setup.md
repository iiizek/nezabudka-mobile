# Настройка Firebase для «Незабудки»

Облачная копия работает, только если в `.env` заданы четыре ключа Firebase. Без них приложение запускается как обычно, а в «Настройках» и на экране входа показывает «Облако не настроено». Бесплатного тарифа Spark достаточно.

## 1. Проект и веб-приложение

1. Откройте [console.firebase.google.com](https://console.firebase.google.com) и создайте проект. Google Analytics можно отключить.
2. На главной странице проекта нажмите значок веб-приложения (`</>`), задайте любое имя, Firebase Hosting не включайте.
3. В блоке «SDK setup and configuration» выберите «Config» и найдите значения `apiKey`, `authDomain`, `projectId`, `appId`.

## 2. Вход по email и паролю

В разделе «Build → Authentication» нажмите «Get started», откройте вкладку «Sign-in method», выберите «Email/Password» и включите первый переключатель (ссылку для входа без пароля включать не нужно).

## 3. База Firestore

1. В разделе «Build → Firestore Database» нажмите «Create database» и выберите ближайший регион.
2. Режим запуска выберите «Production mode».
3. На вкладке «Rules» замените правила на следующие и нажмите «Publish»:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```

Так копию может читать и писать только её владелец. Остальные документы закрыты.

## 4. Ключи в `.env`

Скопируйте `.env.example` в `.env` в корне проекта и впишите значения без кавычек:

```
EXPO_PUBLIC_FIREBASE_API_KEY=...
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=...
EXPO_PUBLIC_FIREBASE_PROJECT_ID=...
EXPO_PUBLIC_FIREBASE_APP_ID=...
```

Файл `.env` не попадает в git. Metro читает его при запуске, поэтому после правки перезапустите сервер с очисткой кеша:

```bash
npx expo start --clear
```

## 5. Проверка

1. В «Настройках» нажмите «Войти или создать аккаунт», зарегистрируйтесь и нажмите «Сохранить».
2. В консоли Firebase в Firestore должен появиться документ `users/<uid>` с полями `payments`, `archived`, `history`, `savedAt`.
3. Проверка правил: создайте второй аккаунт и убедитесь, что его копия лежит в отдельном документе. В консоли на вкладке «Rules» кнопка «Rules Playground» позволяет проверить чтение чужого `users/<uid>` от имени второго пользователя: доступ должен быть запрещён.
