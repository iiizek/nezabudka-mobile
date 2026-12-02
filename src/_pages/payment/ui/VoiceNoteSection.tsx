import { View } from 'react-native';

import { useTranslation } from '@/shared/i18n';
import { AppText } from '@/shared/ui/app-text';
import { Button } from '@/shared/ui/button';
import { createStyles } from '@/shared/ui/theme';

import { useVoiceNote } from '../lib/hooks/useVoiceNote.hook';
import { VoiceNotePlayer } from './VoiceNotePlayer';
import { VoiceNoteRecording } from './VoiceNoteRecording';

interface IVoiceNoteSectionProps {
	paymentId: string;
}

/** Блок «Голосовая заметка» существующего платежа: кнопка записи, идущая запись или плеер. */
export function VoiceNoteSection({ paymentId }: IVoiceNoteSectionProps) {
	const styles = useStyles();
	const { t } = useTranslation();
	const { note, recording, starting, elapsedMs, record, stop, remove } = useVoiceNote(paymentId);

	return (
		<View style={styles.root}>
			<AppText variant='label' color='ink2'>
				{t('voiceNote.title')}
			</AppText>
			{recording ? (
				<VoiceNoteRecording elapsedMs={elapsedMs} onStop={stop} />
			) : (
				<>
					{note && <VoiceNotePlayer key={note.uri} note={note} onRemove={remove} />}
					<Button
						variant='secondary'
						label={note ? t('voiceNote.rerecord') : t('voiceNote.record')}
						onPress={record}
						disabled={starting}
					/>
				</>
			)}
		</View>
	);
}

const useStyles = createStyles((t) => ({
	root: {
		gap: t.space.xs,
	},
}));
