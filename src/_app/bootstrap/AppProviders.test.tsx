import { Text } from 'react-native';
import { render, screen } from '@testing-library/react-native';

import { AppProviders } from './AppProviders';
import { loadSavedData, startPaymentWatchers } from './startup';

jest.mock('expo-font', () => ({ useFonts: () => [true, null] }));

jest.mock('expo-router', () => ({
	DefaultTheme: { colors: {} },
	ThemeProvider: ({ children }: { children: React.ReactNode }) => children,
}));

jest.mock('expo-splash-screen', () => ({ preventAutoHideAsync: jest.fn(), hideAsync: jest.fn() }));
jest.mock('@/features/cloud-backup', () => ({ startCloudSession: jest.fn() }));
jest.mock('@/shared/api/notifications.api', () => ({ setupNotifications: () => Promise.resolve() }));
jest.mock('./startup', () => ({ loadSavedData: jest.fn(), startPaymentWatchers: jest.fn() }));

beforeEach(() => {
	jest.clearAllMocks();
});

async function openApp() {
	await render(
		<AppProviders>
			<Text>Экран</Text>
		</AppProviders>
	);

	await screen.findByText('Экран');
}

it('после загрузки данных запускает слежение за платежами', async () => {
	jest.mocked(loadSavedData).mockResolvedValue(true);

	await openApp();

	expect(startPaymentWatchers).toHaveBeenCalledTimes(1);
});

it('если платежи не прочитались, открывается без слежения, чтобы не удалить их файлы и события', async () => {
	jest.mocked(loadSavedData).mockResolvedValue(false);

	await openApp();

	expect(startPaymentWatchers).not.toHaveBeenCalled();
});
