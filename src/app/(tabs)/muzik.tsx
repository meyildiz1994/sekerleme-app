import { SymbolView } from 'expo-symbols';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { formatRemaining } from '@/core';
import { SLEEP_TIMER_OPTIONS, SOUNDS, type SoundCategory } from '@/content/sounds';
import { usePlayer } from '@/features/music/PlayerProvider';
import { tr } from '@/i18n/tr';
import { AppText, Card, Mascot, radius, Screen, spacing, touch, useAppTheme } from '@/ui';

const CATEGORIES: SoundCategory[] = ['noise', 'home', 'nature', 'lullaby'];

export default function MusicScreen() {
  const { colors } = useAppTheme();
  const { current, playing, toggle, pause, resume, timerMinutes, timerEndsAt, setTimer } = usePlayer();

  return (
    <Screen title={tr.music.title}>
      <Card style={styles.nowPlaying}>
        <Mascot mood={playing ? 'sleeping' : 'yawning'} size={110} />
        <AppText variant="title" style={styles.center}>
          {current?.title ?? tr.music.nothingPlaying}
        </AppText>
        {!current ? (
          <AppText tone="secondary" style={styles.center}>
            {tr.music.nothingPlayingBody}
          </AppText>
        ) : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={playing ? tr.music.pause : tr.music.play}
            onPress={playing ? pause : resume}
            style={[styles.bigButton, { backgroundColor: colors.primary }]}>
            <SymbolView
              name={playing ? { ios: 'pause.fill', android: 'pause', web: 'pause' } : { ios: 'play.fill', android: 'play_arrow', web: 'play_arrow' }}
              size={34}
              tintColor={colors.onPrimary}
            />
          </Pressable>
        )}

        <AppText variant="label" style={styles.timerTitle}>
          {tr.music.timer}
        </AppText>
        <View style={styles.chips} accessibilityRole="radiogroup">
          {[null, ...SLEEP_TIMER_OPTIONS].map((minutes) => {
            const selected = timerMinutes === minutes;
            return (
              <Pressable
                key={minutes ?? 'off'}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                onPress={() => setTimer(minutes)}
                style={[styles.chip, { backgroundColor: selected ? colors.primary : colors.surfaceRaised }]}>
                <AppText variant="caption" style={{ color: selected ? colors.onPrimary : colors.text }}>
                  {minutes === null ? tr.music.timerOff : tr.music.timerOption(minutes)}
                </AppText>
              </Pressable>
            );
          })}
        </View>
        {timerEndsAt ? <TimerText endsAt={timerEndsAt} /> : (
          <AppText variant="caption" tone="secondary" style={styles.center}>
            {tr.music.timerNone}
          </AppText>
        )}
      </Card>

      {CATEGORIES.map((category) => (
        <View key={category} style={styles.section}>
          <AppText variant="heading" style={styles.sectionTitle}>
            {tr.music.categories[category]}
          </AppText>
          <View style={styles.grid}>
            {SOUNDS.filter((s) => s.category === category).map((sound) => {
              const active = current?.id === sound.id;
              const isPlaying = active && playing;
              return (
                <Pressable
                  key={sound.id}
                  accessibilityRole="button"
                  accessibilityLabel={isPlaying ? tr.music.pauseSound(sound.title) : tr.music.playSound(sound.title)}
                  accessibilityState={{ selected: active }}
                  onPress={() => toggle(sound)}
                  style={({ pressed }) => [
                    styles.tile,
                    { backgroundColor: active ? colors.primary : colors.surface },
                    pressed && styles.pressed,
                  ]}>
                  <SymbolView name={sound.icon} size={26} tintColor={active ? colors.onPrimary : colors.text} />
                  <AppText variant="label" style={{ color: active ? colors.onPrimary : colors.text }}>
                    {sound.title}
                  </AppText>
                  <AppText variant="caption" style={{ color: active ? colors.onPrimary : colors.textSecondary }}>
                    {sound.description}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
        </View>
      ))}

      <AppText variant="caption" tone="secondary" style={styles.center}>
        {tr.music.safety}
      </AppText>
    </Screen>
  );
}

function TimerText({ endsAt }: { endsAt: number }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <AppText variant="caption" tone="secondary" style={styles.center}>
      {tr.music.timerRemaining(formatRemaining(now, endsAt))}
    </AppText>
  );
}

const styles = StyleSheet.create({
  nowPlaying: { alignItems: 'center', gap: spacing.sm },
  center: { textAlign: 'center' },
  bigButton: {
    width: touch.bigAction,
    height: touch.bigAction,
    borderRadius: touch.bigAction / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerTitle: { marginTop: spacing.sm },
  chips: { flexDirection: 'row', gap: spacing.xs, alignSelf: 'stretch' },
  chip: { flex: 1, minHeight: 40, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  section: { gap: spacing.sm },
  sectionTitle: { paddingHorizontal: spacing.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: spacing.sm },
  tile: { width: '48.5%', borderRadius: radius.lg, padding: spacing.md, gap: 4, minHeight: 108 },
  pressed: { opacity: 0.7 },
});
