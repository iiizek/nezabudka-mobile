import { useRef, useState } from 'react';
import { Alert } from 'react-native';

import { i18n } from '@/shared/i18n';

import { exportBackup, exportPaymentsCsv, type ExportResult, importBackup } from '../../model/data-files.actions';

export type DataFilesOperation = 'csv' | 'backup' | 'import';

function confirmReplace(paymentCount: number): Promise<boolean> {
	return new Promise((resolve) => {
		Alert.alert(
			i18n.t('data.replaceTitle'),
			i18n.t('data.replaceMessage', { count: paymentCount }),
			[
				{ text: i18n.t('common.cancel'), style: 'cancel', onPress: () => resolve(false) },
				{ text: i18n.t('data.replace'), style: 'destructive', onPress: () => resolve(true) },
			],
			{ cancelable: true, onDismiss: () => resolve(false) }
		);
	});
}

function showExportResult(result: ExportResult) {
	if (result.kind === 'empty') Alert.alert(i18n.t('data.emptyTitle'), i18n.t('data.emptyMessage'));
	else if (result.kind === 'error') Alert.alert(i18n.t('data.shareFailedTitle'), i18n.t('data.shareFailedMessage'));
}

/** Запускает экспорт и импорт файлов с окнами подтверждения и итоговыми сообщениями. */
export function useDataFiles() {
	const running = useRef(false);
	const [operation, setOperation] = useState<DataFilesOperation | null>(null);

	async function run(kind: DataFilesOperation, action: () => Promise<void>) {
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

	const exportCsv = () => run('csv', async () => showExportResult(await exportPaymentsCsv()));

	const exportJson = () => run('backup', async () => showExportResult(await exportBackup()));

	const importJson = () =>
		run('import', async () => {
			const result = await importBackup(confirmReplace);

			if (result.kind === 'imported') {
				Alert.alert(i18n.t('data.imported'), i18n.t('data.importedMessage'));
			} else if (result.kind === 'invalid') {
				Alert.alert(i18n.t('data.invalidTitle'), i18n.t('data.invalidMessage'));
			} else if (result.kind === 'unreadable') {
				Alert.alert(i18n.t('data.unreadableTitle'), i18n.t('data.unreadableMessage'));
			}
		});

	return { operation, exportCsv, exportJson, importJson };
}
