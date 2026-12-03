import type { ThemeMode } from '../model/settings.types';

/** Определяет схему оформления: в режиме «Авто» она следует за телефоном. */
export function resolveScheme(mode: ThemeMode, systemScheme: string | null | undefined): 'light' | 'dark' {
	if (mode !== 'auto') return mode;

	return systemScheme === 'dark' ? 'dark' : 'light';
}
