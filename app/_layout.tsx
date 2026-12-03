import { AppProviders, RootStack } from '@/_app';

export default function RootLayout() {
	return (
		<AppProviders>
			<RootStack />
		</AppProviders>
	);
}
