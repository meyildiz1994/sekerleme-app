import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useEffect, useRef, useState } from 'react';
import { Linking, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { usePlayer } from '@/features/music/PlayerProvider';
import { MAX_RECORDING_SEC, useRecordings } from '@/features/music/useRecordings';
import { tr } from '@/i18n/tr';
import { AppText, Button, Card, IconButton, Mascot, radius, Screen, spacing, touch, typography, useAppTheme } from '@/ui';

const t = tr.music.record;
/** Bundan kısa kayıt saklanmaz (sn) */
const MIN_SEC = 2;

type Phase = 'idle' | 'recording' | 'review' | 'denied';

const mmss = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;

/** Ebeveynin kendi sesini kaydettiği ekran: kaydet → dinle → adlandır → sakla */
export default function RecordScreen() {
  const { colors } = useAppTheme();
  const { pause } = usePlayer();
  const { recordings, add } = useRecordings();
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const state = useAudioRecorderState(recorder, 250);
  const preview = useAudioPlayer(null);
  const previewStatus = useAudioPlayerStatus(preview);
  const [phase, setPhase] = useState<Phase>('idle');
  const [uri, setUri] = useState<string | null>(null);
  const [duration, setDuration] = useState(0);
  const [name, setName] = useState(() => t.defaultName(recordings.length + 1));
  const [error, setError] = useState<string | null>(null);
  const stopping = useRef(false);

  const elapsed = state.durationMillis / 1000;

  const stop = async () => {
    if (stopping.current) return;
    stopping.current = true;
    try {
      await recorder.stop();
      await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
      const sec = recorder.getStatus().durationMillis / 1000 || elapsed;
      if (!recorder.uri || sec < MIN_SEC) {
        setError(t.tooShort);
        setPhase('idle');
        return;
      }
      setUri(recorder.uri);
      setDuration(sec);
      preview.replace({ uri: recorder.uri });
      setPhase('review');
    } finally {
      stopping.current = false;
    }
  };

  // Süre dolunca kayıt kendiliğinden biter
  useEffect(() => {
    if (phase === 'recording' && elapsed >= MAX_RECORDING_SEC) void stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, elapsed]);

  const start = async () => {
    setError(null);
    try {
      const permission = await requestRecordingPermissionsAsync();
      if (!permission.granted) {
        setPhase('denied');
        return;
      }
      pause();
      preview.pause();
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await recorder.prepareToRecordAsync();
      recorder.record();
      setPhase('recording');
    } catch {
      setError(t.failed);
      setPhase('idle');
    }
  };

  const save = () => {
    if (!uri) return;
    preview.pause();
    add(uri, name.trim().slice(0, 40) || t.defaultName(recordings.length + 1), Math.round(duration));
    router.back();
  };

  const close = () => {
    if (phase === 'recording') void recorder.stop();
    preview.pause();
    router.back();
  };

  return (
    <Screen
      title={t.title}
      headerRight={<IconButton icon={{ ios: 'xmark', android: 'close', web: 'close' }} label={tr.settings.close} onPress={close} />}>
      <Card style={styles.card}>
        <View style={styles.mascot}>
          <Mascot mood={phase === 'recording' ? 'happy' : 'yawning'} size={96} />
        </View>
        {phase === 'denied' ? (
          <>
            <AppText variant="heading" style={styles.center}>
              {t.permissionTitle}
            </AppText>
            <AppText tone="secondary" style={styles.center}>
              {t.permissionBody}
            </AppText>
            <Button label={t.openSettings} onPress={() => void Linking.openSettings()} />
          </>
        ) : phase === 'review' ? (
          <>
            <AppText variant="display" style={styles.center}>
              {mmss(duration)}
            </AppText>
            <Button
              variant="soft"
              label={previewStatus.playing ? t.stopListening : t.listen}
              onPress={() => {
                if (previewStatus.playing) preview.pause();
                else {
                  if (previewStatus.didJustFinish || previewStatus.currentTime >= previewStatus.duration - 0.1) void preview.seekTo(0);
                  preview.play();
                }
              }}
            />
            <View style={styles.field}>
              <AppText variant="label">{t.nameLabel}</AppText>
              <TextInput
                accessibilityLabel={t.nameLabel}
                value={name}
                onChangeText={setName}
                maxLength={40}
                autoCorrect={false}
                style={[styles.input, typography.label, { color: colors.text, backgroundColor: colors.surface, borderColor: colors.border }]}
              />
            </View>
            <Button label={t.save} onPress={save} />
            <Button
              variant="text"
              label={t.again}
              onPress={() => {
                preview.pause();
                setUri(null);
                setPhase('idle');
              }}
            />
          </>
        ) : (
          <>
            <AppText tone="secondary" style={styles.center}>
              {phase === 'recording' ? t.recording : t.intro}
            </AppText>
            <AppText variant="hero" style={styles.center} accessibilityLiveRegion="polite">
              {mmss(phase === 'recording' ? elapsed : 0)}
            </AppText>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={phase === 'recording' ? t.stop : t.start}
              onPress={phase === 'recording' ? () => void stop() : () => void start()}
              style={[styles.recordButton, { backgroundColor: colors.primary }]}>
              <SymbolView
                name={
                  phase === 'recording'
                    ? { ios: 'stop.fill', android: 'stop', web: 'stop' }
                    : { ios: 'mic.fill', android: 'mic', web: 'mic' }
                }
                size={34}
                tintColor={colors.onPrimary}
              />
            </Pressable>
            <AppText variant="label" style={styles.center}>
              {phase === 'recording' ? t.stop : t.start}
            </AppText>
            <AppText variant="caption" tone="secondary" style={styles.center}>
              {t.maxNote}
            </AppText>
          </>
        )}
        {error ? (
          <AppText tone="caution" style={styles.center}>
            {error}
          </AppText>
        ) : null}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'stretch', gap: spacing.md },
  center: { textAlign: 'center' },
  mascot: { alignItems: 'center' },
  recordButton: {
    alignSelf: 'center',
    width: touch.bigAction + 16,
    height: touch.bigAction + 16,
    borderRadius: (touch.bigAction + 16) / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  field: { gap: spacing.xs },
  input: { minHeight: touch.button, borderWidth: 1.5, borderRadius: radius.md, paddingHorizontal: spacing.md },
});
