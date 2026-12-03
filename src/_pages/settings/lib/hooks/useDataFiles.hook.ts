import { Alert } from 'react-native';

import { i18n } from '@/shared/i18n';
import { confirmAction } from '@/shared/lib/confirm-action';
import { useOperation } from '@/shared/lib/useOperation.hook';

import { exportBackup, exportPaymentsCsv, type ExportResult, importBackup } from '../../model/data-files.actions';

function showExportResult(result: ExportResult) {
	if (result === 'empty') Alert.alert(i18n.t('data.emptyTitle'), i18n.t('data.emptyMessage'));
	else if (result === 'error') Alert.alert(i18n.t('data.shareFailedTitle'), i18n.t('data.shareFailedMessage'));
}

/** Выполняет действия острова «Данные на телефоне» и сообщает, чем они закончились. */
export function useDataFiles() {
	const { operation, run } = useOperation<'csv' | 'backup' | 'import'>();

	const exportCsv = () => run('csv', async () => showExportResult(await exportPaymentsCsv()));

	const exportJson = () => run('backup', async () => showExportResult(await exportBackup()));

	const importJson = () =>
		run('import', async () => {
			const result = await importBackup((paymentCount) =>
				confirmAction({
					title: i18n.t('data.replaceTitle'),
					message: i18n.t('data.replaceMessage', { count: paymentCount }),
					action: i18n.t('data.replace'),
				})
			);

			switch (result) {
				case 'imported':
					return Alert.alert(i18n.t('data.imported'), i18n.t('data.importedMessage'));
				case 'invalid':
					return Alert.alert(i18n.t('data.invalidTitle'), i18n.t('data.invalidMessage'));
				case 'unreadable':
					return Alert.alert(i18n.t('data.unreadableTitle'), i18n.t('data.unreadableMessage'));
			}
		});

	return { busy: operation !== null, exportCsv, exportJson, importJson };
}
