import { useRef, useState } from 'react';
import { Alert } from 'react-native';

import { formatBackupInfo, restoreBackup, saveBackup, signOut } from '@/features/cloud-backup';

export type BackupOperation = 'save' | 'restore';

function ask(title: string, message: string, confirmLabel: string): Promise<boolean> {
	return new Promise((resolve) => {
		Alert.alert(
			title,
			message,
			[
				{ text: 'Отмена', style: 'cancel', onPress: () => resolve(false) },
				{ text: confirmLabel, onPress: () => resolve(true) },
			],
			{ cancelable: true, onDismiss: () => resolve(false) }
		);
	});
}

/** Запускает сохранение, восстановление и выход с окнами подтверждения и итоговыми сообщениями. */
export function useCloudBackup() {
	const running = useRef(false);
	const [operation, setOperation] = useState<BackupOperation | null>(null);

	async function run(kind: BackupOperation, action: () => Promise<void>) {
		// Состояние обновляется после рендера, поэтому второе нажатие ловит флаг в ref.
		if (running.current) return;
		running.current = true;
		setOperation(kind);
		try {
			await action();
		} finally {
			running.current = false;
			setOperation(null);
		}
	}

	const save = () =>
		run('save', async () => {
			const result = await saveBackup(() =>
				ask('Сохранить пустую копию?', 'На телефоне нет данных, облачная копия станет пустой.', 'Сохранить')
			);
			if (result.kind === 'saved') Alert.alert('Копия сохранена', formatBackupInfo(result.info));
			else if (result.kind === 'offline' || result.kind === 'error') Alert.alert('Не сохранено', result.message);
		});

	const restore = () =>
		run('restore', async () => {
			const result = await restoreBackup((info) =>
				ask(
					'Восстановить из облака?',
					`Копия: ${formatBackupInfo(info)}. Данные на телефоне будут заменены.`,
					'Восстановить'
				)
			);
			if (result.kind === 'restored') Alert.alert('Данные восстановлены', 'Платежи на телефоне заменены копией.');
			else if (result.kind === 'none') Alert.alert('Нет копии', 'В облаке нет копии');
			else if (result.kind === 'corrupt') Alert.alert('Не восстановлено', 'Копия повреждена');
			else if (result.kind === 'offline' || result.kind === 'error')
				Alert.alert('Не восстановлено', result.message);
		});

	const logOut = async () => {
		const result = await signOut();
		if (!result.ok) Alert.alert('Не удалось выйти', result.message);
	};

	return { operation, save, restore, logOut };
}
