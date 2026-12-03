/** Проверяет, что значение входит в список допустимых, и сужает его тип. */
export function isOneOf<T>(options: readonly T[], value: unknown): value is T {
	return options.some((option) => option === value);
}
