import IconPlayerStop from '@tabler/icons-react-native/IconPlayerStop';
import { View } from 'react-native';

import { formatDuration, MAX_VOICE_NOTE_MS } from '@/features/voice-notes';
import { useTranslation } from '@/shared/i18n';
import { AppText } from '@/shared/ui/app-text';
import { IconButton } from '@/shared/ui/icon-button';
import { createStyles } from '@/shared/ui/theme';

interface IVoiceNoteRecordingProps {
	elapsedMs: number;
	onStop: () => void;
}

/** Идущая запись: прошедшее время с пределом и кнопка остановки. */
export function VoiceNoteRecording({ elapsedMs, onStop }: IVoiceNoteRecordingProps) {
	const styles = useStyles();
	const { t } = useTranslation();
	const time = formatDuration(elapsedMs);

	return (
		<View style={styles.root} accessible accessibilityLabel={t('voiceNote.recording', { time })}>
			<View style={styles.dot} />
			<AppText variant='label' style={styles.time}>
				{time} / {formatDuration(MAX_VOICE_NOTE_MS)}
			</AppText>
			<IconButton
				icon={IconPlayerStop}
				variant='primary'
				accessibilityLabel={t('voiceNote.stop')}
				onPress={onStop}
			/>
		</View>
	);
}

const useStyles = createStyles((t) => ({
	root: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: t.space.sm,
		padding: t.space.xs,
		paddingLeft: t.space.md,
		borderRadius: t.radius.button,
		backgroundColor: t.colors.inset,
	},
	dot: {
		width: 10,
		height: 10,
		borderRadius: 5,
		backgroundColor: t.colors.overdue,
	},
	time: {
		flex: 1,
	},
}));
