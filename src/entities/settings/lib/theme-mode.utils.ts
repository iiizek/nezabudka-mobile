import type { ThemeMode } from '../model/settings.types';

export type ColorSchemeName = 'light' | 'dark';

/** Выбирает схему оформления по режиму и системной схеме; без системной в «Авто» берётся светлая. */
export function resolveScheme(mode: ThemeMode, systemScheme: ColorSchemeName | null | undefined): ColorSchemeName {
	if (mode === 'auto') {
		return systemScheme === 'dark' ? 'dark' : 'light';
	}

	return mode;
}
