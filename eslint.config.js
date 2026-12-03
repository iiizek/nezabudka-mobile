const stylistic = require('@stylistic/eslint-plugin');
const expoConfig = require('eslint-config-expo/flat');
const simpleImportSort = require('eslint-plugin-simple-import-sort');
const { defineConfig } = require('eslint/config');

const JUMP_STATEMENTS = ['return', 'throw', 'break', 'continue'];

const SPACED_STATEMENTS = [
	'if',
	'for',
	'while',
	'do',
	'switch',
	'try',
	'multiline-block-like',
	'multiline-const',
	'multiline-let',
	'multiline-expression',
	'function',
	'class',
	'interface',
	'multiline-type',
	'multiline-export',
	'enum',
];

module.exports = defineConfig([
	expoConfig,
	{
		ignores: ['dist/*', '.expo/*'],
	},

	{
		rules: {
			'no-restricted-imports': [
				'error',
				{
					paths: [
						{
							name: '@tabler/icons-react-native',
							message:
								'Импортируй иконку по отдельному пути: @tabler/icons-react-native/IconPlus. Импорт из корня затягивает в сборку весь набор.',
						},
					],
				},
			],
		},
	},

	// Пустые строки отделяют выход из блока, условия, циклы и многострочные конструкции от соседнего кода.
	{
		files: ['**/*.{ts,tsx}'],
		plugins: { '@stylistic': stylistic },
		rules: {
			'@stylistic/padding-line-between-statements': [
				'error',
				{ blankLine: 'always', prev: 'directive', next: '*' },
				{ blankLine: 'always', prev: '*', next: JUMP_STATEMENTS },
				{ blankLine: 'always', prev: '*', next: SPACED_STATEMENTS },
				{ blankLine: 'always', prev: SPACED_STATEMENTS, next: '*' },
			],
		},
	},

	// Порядок импортов: React и пакеты, затем слои FSD сверху вниз, затем соседние файлы.
	{
		files: ['**/*.{ts,tsx}'],
		plugins: { 'simple-import-sort': simpleImportSort },
		rules: {
			'simple-import-sort/imports': [
				'error',
				{
					groups: [
						['^\\u0000'],
						['^react', '^@?\\w'],
						['^@/_app', '^@/_pages', '^@/features', '^@/entities', '^@/shared'],
						['^\\.'],
					],
				},
			],
		},
	},

	{
		files: ['**/*.{ts,tsx}'],
		rules: {
			// Короткий выход вида if (!x) return; остаётся без скобок, тело в несколько строк их требует.
			curly: ['error', 'multi-line', 'consistent'],
			'no-nested-ternary': 'error',
			'react/no-multi-comp': 'error',
		},
	},

	// Правила, которым нужны типы: забытый await и устаревшие API, которые Expo меняет в каждом SDK.
	{
		files: ['**/*.{ts,tsx}'],
		languageOptions: {
			parserOptions: { projectService: true, tsconfigRootDir: __dirname },
		},
		rules: {
			'@typescript-eslint/no-floating-promises': 'error',
			// Асинхронный обработчик в JSX вроде onPress={save} допустим: его результат никто не ждёт.
			'@typescript-eslint/no-misused-promises': ['error', { checksVoidReturn: { attributes: false } }],
			'@typescript-eslint/await-thenable': 'error',
			'@typescript-eslint/no-deprecated': 'error',
		},
	},
]);
