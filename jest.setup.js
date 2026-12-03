// Нативного хранилища в тестах нет, а настройки и сторы фич читают его при импорте.
jest.mock('@react-native-async-storage/async-storage', () =>
	jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock')
);
