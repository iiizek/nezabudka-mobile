const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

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
]);
