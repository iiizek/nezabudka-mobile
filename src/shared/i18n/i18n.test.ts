it('склоняет слова и на Android, где движок не знает Intl.PluralRules', () => {
	const { PluralRules } = Intl;
	Reflect.deleteProperty(Intl, 'PluralRules');

	jest.isolateModules(() => {
		const { i18n } = jest.requireActual<typeof import('./i18n')>('./i18n');
		const words = [1, 4, 5, 21].map((count) => i18n.t('payments.count', { count }).replace(/\s/, ' '));

		expect(words).toEqual(['1 платёж', '4 платежа', '5 платежей', '21 платёж']);
	});

	Object.assign(Intl, { PluralRules });
});
