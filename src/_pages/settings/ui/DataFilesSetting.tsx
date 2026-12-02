import IconDownload from '@tabler/icons-react-native/IconDownload';
import IconTable from '@tabler/icons-react-native/IconTable';
import IconUpload from '@tabler/icons-react-native/IconUpload';

import { useTranslation } from '@/shared/i18n';
import { AppText } from '@/shared/ui/app-text';
import { Island } from '@/shared/ui/island';
import { createStyles } from '@/shared/ui/theme';

import { useDataFiles } from '../lib/hooks/useDataFiles.hook';
import { DataRow } from './DataRow';

/** Остров «Данные на телефоне»: экспорт в CSV и JSON и импорт из JSON. */
export function DataFilesSetting() {
	const styles = useStyles();
	const { t } = useTranslation();
	const { operation, exportCsv, exportJson, importJson } = useDataFiles();
	const busy = operation !== null;

	return (
		<Island accessibilityLabel={t('data.a11y')} style={styles.island}>
			<AppText variant='label' color='ink2' style={styles.title}>
				{t('data.title')}
			</AppText>
			<DataRow
				icon={IconTable}
				label={t('data.exportCsv')}
				hint={t('data.exportCsvHint')}
				disabled={busy}
				onPress={() => void exportCsv()}
			/>
			<DataRow
				icon={IconDownload}
				label={t('data.backup')}
				hint={t('data.backupHint')}
				disabled={busy}
				onPress={() => void exportJson()}
			/>
			<DataRow
				icon={IconUpload}
				label={t('data.import')}
				hint={t('data.importHint')}
				disabled={busy}
				onPress={() => void importJson()}
			/>
		</Island>
	);
}

const useStyles = createStyles((t) => ({
	island: {
		gap: 0,
		paddingHorizontal: t.space.sm,
		paddingBottom: t.space.sm,
	},
	title: {
		paddingHorizontal: t.space.sm,
		paddingBottom: t.space.sm,
	},
}));
