import fsd from '@feature-sliced/steiger-plugin';
import { defineConfig } from 'steiger';

export default defineConfig([
	...fsd.configs.recommended,

	{
		ignores: ['**/*.test.ts', '**/*.test.tsx'],
	},

	{
		rules: {
			'fsd/inconsistent-naming': 'off',
			'fsd/excessive-slicing': 'warn',
			'fsd/repetitive-naming': 'warn',
			'fsd/no-segmentless-slices': 'warn',
			// Фича с одним потребителем бывает оправдана, поэтому только предупреждение
			'fsd/insignificant-slice': 'warn',
			// Слои _app и _pages steiger распознаёт, а это правило префикс не учитывает и считает опечаткой
			'fsd/typo-in-layer-name': 'off',
		},
	},

	{
		files: ['./src/shared/**'],
		rules: {
			'fsd/no-public-api-sidestep': 'off',
			'fsd/public-api': 'off',
			'fsd/no-reserved-folder-names': 'off',
			'fsd/segments-by-purpose': 'off',
		},
	},
]);
