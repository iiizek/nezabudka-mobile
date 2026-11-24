import fsd from '@feature-sliced/steiger-plugin';
import { defineConfig } from 'steiger';

export default defineConfig([
	...fsd.configs.recommended,

	{
		// Тесты законно импортируют соседние слайсы и внутренности модулей.
		ignores: ['**/*.test.ts', '**/*.test.tsx'],
	},

	{
		rules: {
			// Сущности называем в единственном числе: payment, settings.
			'fsd/inconsistent-naming': 'off',
			'fsd/excessive-slicing': 'warn',
			'fsd/repetitive-naming': 'warn',
			'fsd/no-segmentless-slices': 'warn',
			// Фича с одним потребителем бывает оправдана, поэтому только предупреждение.
			'fsd/insignificant-slice': 'warn',
		},
	},

	{
		// В shared прямые импорты из модулей и группировка не по сегментам — норма.
		files: ['./src/shared/**'],
		rules: {
			'fsd/no-public-api-sidestep': 'off',
			'fsd/public-api': 'off',
			'fsd/no-reserved-folder-names': 'off',
			'fsd/segments-by-purpose': 'off',
		},
	},
]);
