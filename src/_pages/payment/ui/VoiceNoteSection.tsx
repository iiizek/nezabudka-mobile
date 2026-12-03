import { useTranslation } from '@/shared/i18n';
import { Button } from '@/shared/ui/button';
import { LabeledField } from '@/shared/ui/labeled-field';

import { useVoiceNote } from '../lib/hooks/useVoiceNote.hook';
import { VoiceNotePlayer } from './VoiceNotePlayer';
import { VoiceNoteRecording } from './VoiceNoteRecording';

interface IVoiceNoteSectionProps {
	paymentId: string;
}

export function VoiceNoteSection({ paymentId }: IVoiceNoteSectionProps) {
	const { t } = useTranslation();
	const { note, recording, starting, elapsedMs, record, stop, remove } = useVoiceNote(paymentId);

	return (
		<LabeledField label={t('voiceNote.title')}>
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
		</LabeledField>
	);
}
