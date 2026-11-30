import { Link, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, Share, StyleSheet, View } from 'react-native';

import { DayTransitionError, getAge, showBedtimeRoutine, type QuickAction } from '@/core';
import { toBirthInfo } from '@/data';
import { useData } from '@/data/DatabaseProvider';
import { useDay } from '@/features/day/DayProvider';
import { BandChangeCard } from '@/features/day/BandChangeCard';
import { BedtimeRoutine } from '@/features/day/BedtimeRoutine';
import { Countdown } from '@/features/day/Countdown';
import { ParentCheckCard } from '@/features/day/ParentCheckCard';
import { planShareText } from '@/features/day/sharePlan';
import { RetimeSheet } from '@/features/day/RetimeSheet';
import { describeStatus, explainTiming } from '@/features/day/status';
import { Timeline } from '@/features/day/Timeline';
import { HealthBanner } from '@/features/notifications/HealthBanner';
import { useProfile } from '@/features/profile/ProfileProvider';
import { tr } from '@/i18n/tr';
import { AppText, Button, Card, IconButton, Mascot, Screen, fonts, spacing } from '@/ui';

const TOAST_MS = 12_000;

/** Bildirim şeridindeki küçük bağlantı; dokunma alanı 44pt kalır. */
function ToastLink({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => [styles.toastLink, pressed && styles.pressed]}>
      <AppText variant="caption" style={styles.toastLinkText}>
        {label}
      </AppText>
    </Pressable>
  );
}

/** Ana ekran: "Şu an ne yapmalıyım?" Tek büyük buton, altta günün özeti. */
export default function NowScreen() {
  const { baby } = useProfile();
  const { now, day, state, actions, lastAction, perform, undo, retime, dismissLastAction, isSamplePlan } = useDay();
  const [error, setError] = useState<string | null>(null);
  const [retimeOpen, setRetimeOpen] = useState(false);
  const status = describeStatus(state, day.log, now);
  const explanation = baby ? explainTiming(state, getAge(toBirthInfo(baby), now).planAgeMonths) : null;

  // Kurulumdan sonraki ilk açılışta kısa tanıtım (bir kez)
  const { settings } = useData();
  useEffect(() => {
    if (settings.getTourSeen()) return;
    const timer = setTimeout(() => router.push('/tanitim'), 400);
    return () => clearTimeout(timer);
  }, [settings]);

  // Kaydedildi bildirimi bir süre sonra kendiliğinden kapanır
  useEffect(() => {
    if (!lastAction || retimeOpen) return;
    const timer = setTimeout(dismissLastAction, TOAST_MS);
    return () => clearTimeout(timer);
  }, [lastAction, retimeOpen, dismissLastAction]);

  const run = (action: QuickAction) => {
    try {
      setError(null);
      perform(action);
    } catch (e) {
      setError(e instanceof DayTransitionError ? tr.now.errors[e.code] : tr.now.errors.invalidTransition);
    }
  };

  return (
    <Screen
      title={tr.now.greeting(baby?.name ?? '')}
      headerRight={
        <Link href="/ayarlar" asChild>
          <IconButton icon={{ ios: 'gearshape', android: 'settings', web: 'settings' }} label={tr.now.settings} />
        </Link>
      }
      footer={
        <>
          {lastAction ? (
            <Card tone="soft" style={styles.toast} accessibilityLiveRegion="polite">
              <AppText variant="caption" style={styles.toastText} numberOfLines={1}>
                {tr.now.saved(tr.now.actions[lastAction.action], tr.clock(lastAction.at))}
              </AppText>
              {lastAction.action !== 'cancelPutDown' && lastAction.action !== 'resumeNap' ? (
                <ToastLink label={tr.now.changeTime} onPress={() => setRetimeOpen(true)} />
              ) : null}
              <ToastLink label={tr.now.undo} onPress={undo} />
            </Card>
          ) : null}
          {error ? (
            <AppText tone="caution" style={styles.center}>
              {error}
            </AppText>
          ) : null}
          <Button label={tr.now.actions[actions.primary]} onPress={() => run(actions.primary)} />
          {actions.secondary.length > 0 ? (
            <View style={styles.secondary}>
              {actions.secondary.map((action) => (
                <View key={action} style={styles.secondaryItem}>
                  <Button variant="soft" label={tr.now.actions[action]} onPress={() => run(action)} />
                </View>
              ))}
            </View>
          ) : null}
        </>
      }>
      <View style={styles.status}>
        <View style={styles.mascot}>
          <Mascot mood={status.mood} size={150} />
        </View>
        <AppText variant="label" style={styles.center}>
          {status.label}
        </AppText>
        {status.countdownTo ? <Countdown to={status.countdownTo} /> : null}
        {status.hero ? (
          <AppText variant="hero" style={styles.center} accessibilityRole="text">
            {status.hero}
          </AppText>
        ) : null}
        {status.unit ? (
          <AppText variant="title" style={styles.center}>
            {status.unit}
          </AppText>
        ) : null}
        {status.body ? (
          <AppText tone="secondary" style={[styles.center, styles.body]}>
            {status.body}
          </AppText>
        ) : null}
      </View>

      {explanation ? (
        <Pressable
          accessibilityRole="link"
          accessibilityHint={tr.now.explainMore}
          onPress={() => router.push({ pathname: '/makale/[id]', params: { id: 'uyaniklik-penceresi' } })}
          style={({ pressed }) => pressed && styles.pressed}>
          <Card tone="soft" style={styles.explain}>
            <AppText variant="caption" tone="secondary">
              {tr.now.explainTitle}
            </AppText>
            <AppText>{explanation}</AppText>
            <AppText variant="label" style={styles.explainLink}>
              {tr.now.explainMore}
            </AppText>
          </Card>
        </Pressable>
      ) : null}

      <HealthBanner />

      <BandChangeCard dayKey={day.dayKey} />

      <ParentCheckCard key={`pc-${day.dayKey}`} dayKey={day.dayKey} log={day.log} now={now} />

      {showBedtimeRoutine(day.log, state.next) ? <BedtimeRoutine key={day.dayKey} dayKey={day.dayKey} /> : null}

      <Timeline day={day.log} plan={state.plan} isSamplePlan={isSamplePlan} />

      {state.next.type !== 'nightSleep' ? (
        <Button
          variant="text"
          label={tr.sharePlan.button}
          onPress={() => void Share.share({ message: planShareText(baby?.name ?? '', state.plan) }).catch(() => {})}
        />
      ) : null}

      {lastAction ? (
        <RetimeSheet
          visible={retimeOpen}
          initial={lastAction.at}
          onSave={retime}
          onClose={() => setRetimeOpen(false)}
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  explain: { gap: spacing.xs },
  explainLink: { textDecorationLine: 'underline' },
  status: { alignItems: 'center', paddingVertical: spacing.sm },
  mascot: { marginBottom: spacing.md },
  center: { textAlign: 'center' },
  body: { paddingHorizontal: spacing.md, marginTop: spacing.xs },
  secondary: { flexDirection: 'row', gap: spacing.sm },
  secondaryItem: { flex: 1 },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    gap: spacing.xs,
  },
  toastText: { flex: 1 },
  toastLink: { minHeight: 36, justifyContent: 'center', paddingHorizontal: spacing.sm },
  toastLinkText: { fontFamily: fonts.bold, textDecorationLine: 'underline' },
  pressed: { opacity: 0.6 },
});
