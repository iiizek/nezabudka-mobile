import IconPlayerPause from '@tabler/icons-react-native/IconPlayerPause';
import IconPlayerPlay from '@tabler/icons-react-native/IconPlayerPlay';
import IconX from '@tabler/icons-react-native/IconX';
import { View } from 'react-native';

import { formatDuration, type IVoiceNote } from '@/features/voice-notes';
import { useTranslation } from '@/shared/i18n';
import { AppText } from '@/shared/ui/app-text';
import { IconButton } from '@/shared/ui/icon-button';
import { createStyles } from '@/shared/ui/theme';

import { useVoicePlayer } from '../lib/hooks/useVoicePlayer.hook';

/** Высоты столбиков полосы прогресса, доли от высоты полосы. */
const BARS = [0.4, 0.7, 0.5, 0.9, 0.6, 1, 0.45, 0.8, 0.55, 0.95, 0.5, 0.75, 0.4, 0.85, 0.6, 0.9, 0.5, 0.7, 0.45, 0.6];

interface IVoiceNotePlayerProps {
	note: IVoiceNote;
	onRemove: () => void;
}

/** Плеер заметки: пуск и пауза, полоса прогресса, время и удаление. */
export function VoiceNotePlayer({ note, onRemove }: IVoiceNotePlayerProps) {
	const styles = useStyles();
	const { t } = useTranslation();
	const { playing, positionMs, progress, failed, toggle } = useVoicePlayer(note);
	const position = formatDuration(positionMs);
	const total = formatDuration(note.durationMs);
	const playedBars = Math.round(progress * BARS.length);

	return (
		<View style={styles.root}>
			<View style={styles.row}>
				<IconButton
					icon={playing ? IconPlayerPause : IconPlayerPlay}
					variant='primary'
					accessibilityLabel={playing ? t('voiceNote.pause') : t('voiceNote.play')}
					onPress={toggle}
				/>
				<View
					style={styles.bars}
					accessible
					accessibilityRole='progressbar'
					accessibilityLabel={t('voiceNote.player', { position, total })}
				>
					{BARS.map((height, index) => (
						<View
							key={index}
							style={[styles.bar, { height: `${height * 100}%` }, index < playedBars && styles.barPlayed]}
						/>
					))}
				</View>
				<AppText variant='label' color='ink2' style={styles.time}>
					{position} / {total}
				</AppText>
				<IconButton icon={IconX} color='ink3' accessibilityLabel={t('voiceNote.remove')} onPress={onRemove} />
			</View>
			{failed && (
				<AppText variant='caption' color='overdue' accessibilityRole='alert'>
					{t('voiceNote.playError')}
				</AppText>
			)}
		</View>
	);
}

const useStyles = createStyles((t) => ({
	root: {
		gap: t.space.xs,
		padding: t.space.xs,
		borderRadius: t.radius.button,
		backgroundColor: t.colors.inset,
	},
	row: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: t.space.xs,
	},
	bars: {
		flex: 1,
		height: 32,
		flexDirection: 'row',
		alignItems: 'center',
		gap: 2,
	},
	bar: {
		flex: 1,
		borderRadius: 2,
		backgroundColor: t.colors.ink3,
		opacity: 0.35,
	},
	barPlayed: {
		opacity: 1,
		backgroundColor: t.colors.primary,
	},
	time: {
		fontVariant: ['tabular-nums'],
	},
}));
