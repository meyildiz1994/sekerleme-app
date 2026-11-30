import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';

import { formatRemaining } from '@/core';
import { SLEEP_TIMER_OPTIONS, SOUNDS, type Sound, type SoundCategory } from '@/content/sounds';
import { useData } from '@/data/DatabaseProvider';
import { usePlayer } from '@/features/music/PlayerProvider';
import { RECORDING_PREFIX, useRecordings } from '@/features/music/useRecordings';
import { PremiumBadge, PremiumLock } from '@/features/monetization/PremiumLock';
import { usePremium } from '@/features/monetization/PremiumProvider';
import { tr } from '@/i18n/tr';
import { AppText, Button, Card, Mascot, radius, Screen, spacing, touch, useAppTheme } from '@/ui';

/** Uyku için ninniler önde; gürültü, ev ve doğa sesleri sakinleştirmek için */
const CATEGORIES: SoundCategory[] = ['lullaby', 'noise', 'home', 'nature'];

export default function MusicScreen() {
  const { colors } = useAppTheme();
  const { current, playing, toggle, pause, resume, timerMinutes, timerEndsAt, setTimer } = usePlayer();
  const { has, openPaywall } = usePremium();
  const canTimer = has('sleepTimer');
  const canRecord = has('ownVoice');
  const startRecording = () => (canRecord ? router.push('/ses-kaydet') : openPaywall());
  const { sounds: mine, remove, canAdd } = useRecordings();
  const m = tr.music.mine;
  const { settings } = useData();
  const [inviteDismissed, setInviteDismissed] = useState(() => settings.getRecordInviteDismissed());
  const showInvite = mine.length === 0 && !inviteDismissed;

  const confirmRemove = (sound: Sound) => {
    Alert.alert(m.deleteTitle(sound.title), m.deleteBody, [
      { text: m.cancel, style: 'cancel' },
      {
        text: m.deleteConfirm,
        style: 'destructive',
        onPress: () => {
          if (current?.id === sound.id) pause();
          remove(sound.id.slice(RECORDING_PREFIX.length));
        },
      },
    ]);
  };

  const tile = (sound: Sound, onLongPress?: () => void) => {
    const active = current?.id === sound.id;
    const isPlaying = active && playing;
    return (
      <Pressable
        key={sound.id}
        accessibilityRole="button"
        accessibilityLabel={isPlaying ? tr.music.pauseSound(sound.title) : tr.music.playSound(sound.title)}
        accessibilityHint={onLongPress ? m.longPressHint : undefined}
        accessibilityState={{ selected: active }}
        onPress={() => toggle(sound)}
        onLongPress={onLongPress}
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
  };

  return (
    <Screen title={tr.music.title}>
      {showInvite ? (
        <Card style={[styles.invite, { backgroundColor: colors.surfaceRaised }]}>
          <Mascot mood="waving" size={96} />
          <AppText variant="title" style={styles.center}>
            {m.inviteTitle}
          </AppText>
          <AppText tone="secondary" style={styles.center}>
            {m.inviteBody}
          </AppText>
          <View style={styles.inviteButtons}>
            <Button label={m.inviteAction} onPress={startRecording} />
            <Button
              variant="text"
              label={m.inviteLater}
              onPress={() => {
                settings.setRecordInviteDismissed();
                setInviteDismissed(true);
              }}
            />
          </View>
        </Card>
      ) : null}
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
              name={
                playing
                  ? { ios: 'pause.fill', android: 'pause', web: 'pause' }
                  : {
                      ios: 'play.fill',
                      android: 'play_arrow',
                      web: 'play_arrow',
                    }
              }
              size={34}
              tintColor={colors.onPrimary}
            />
          </Pressable>
        )}

        <View style={styles.timerHead}>
          <AppText variant="label">{tr.music.timer}</AppText>
          {canTimer ? null : <PremiumBadge />}
        </View>
        {canTimer ? (
          <View style={styles.chips} accessibilityRole="radiogroup">
            {[null, ...SLEEP_TIMER_OPTIONS].map((minutes) => {
              const selected = timerMinutes === minutes;
              return (
                <Pressable
                  key={minutes ?? 'off'}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  onPress={() => setTimer(minutes)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: selected ? colors.primary : colors.surfaceRaised,
                    },
                  ]}>
                  <AppText variant="caption" style={{ color: selected ? colors.onPrimary : colors.text }}>
                    {minutes === null ? tr.music.timerOff : tr.music.timerOption(minutes)}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
        ) : (
          <View style={styles.lockWrap}>
            <PremiumLock feature="sleepTimer" />
          </View>
        )}
        {timerEndsAt ? (
          <TimerText endsAt={timerEndsAt} />
        ) : (
          <AppText variant="caption" tone="secondary" style={styles.center}>
            {tr.music.timerNone}
          </AppText>
        )}
      </Card>

      <View style={styles.section}>
        <View style={[styles.sectionTitle, styles.titleRow]}>
          <AppText variant="heading">{tr.music.categories.mine}</AppText>
          {canRecord ? null : <PremiumBadge />}
        </View>
        <AppText variant="caption" tone="secondary" style={styles.sectionTitle}>
          {m.intro}
        </AppText>
        <View style={styles.grid}>
          {mine.map((sound) => tile(sound, () => confirmRemove(sound)))}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={m.add}
            disabled={!canAdd}
            onPress={startRecording}
            style={({ pressed }) => [
              styles.tile,
              styles.addTile,
              { borderColor: colors.border },
              pressed && styles.pressed,
              !canAdd && styles.disabled,
            ]}>
            <SymbolView
              name={{ ios: 'mic.badge.plus', android: 'mic', web: 'mic' }}
              size={26}
              tintColor={colors.text}
            />
            <AppText variant="label">{m.add}</AppText>
            <AppText variant="caption" tone="secondary">
              {canAdd ? m.addHint : m.full}
            </AppText>
          </Pressable>
        </View>
      </View>

      {CATEGORIES.map((category) => (
        <View key={category} style={styles.section}>
          <AppText variant="heading" style={styles.sectionTitle}>
            {tr.music.categories[category]}
          </AppText>
          {tr.music.categoryHints[category] ? (
            <AppText variant="caption" tone="secondary" style={styles.sectionTitle}>
              {tr.music.categoryHints[category]}
            </AppText>
          ) : null}
          <View style={styles.grid}>{SOUNDS.filter((s) => s.category === category).map((sound) => tile(sound))}</View>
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
  invite: { alignItems: 'center', gap: spacing.sm },
  inviteButtons: { alignSelf: 'stretch', gap: spacing.xs },
  center: { textAlign: 'center' },
  bigButton: {
    width: touch.bigAction,
    height: touch.bigAction,
    borderRadius: touch.bigAction / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerHead: {
    marginTop: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  lockWrap: { alignSelf: 'stretch' },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  chips: { flexDirection: 'row', gap: spacing.xs, alignSelf: 'stretch' },
  chip: {
    flex: 1,
    minHeight: 40,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: { gap: spacing.sm },
  sectionTitle: { paddingHorizontal: spacing.sm },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: spacing.sm,
  },
  tile: {
    width: '48.5%',
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: 4,
    minHeight: 108,
  },
  pressed: { opacity: 0.7 },
  addTile: { borderWidth: 1.5, borderStyle: 'dashed' },
  disabled: { opacity: 0.5 },
});
