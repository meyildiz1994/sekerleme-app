import { router } from "expo-router";
import { useEffect, useState } from "react";
import { SymbolView, type SymbolViewProps } from "expo-symbols";
import { Pressable, Share, StyleSheet, View } from "react-native";

import {
  DayTransitionError,
  getAge,
  showBedtimeRoutine,
  type QuickAction,
} from "@/core";
import { toBirthInfo } from "@/data";
import { useData } from "@/data/DatabaseProvider";
import { useDay } from "@/features/day/DayProvider";
import { BandChangeCard } from "@/features/day/BandChangeCard";
import { BedtimeRoutine } from "@/features/day/BedtimeRoutine";
import { Countdown } from "@/features/day/Countdown";
import { ParentCheckCard } from "@/features/day/ParentCheckCard";
import { planShareText } from "@/features/day/sharePlan";
import { RetimeSheet } from "@/features/day/RetimeSheet";
import { describeStatus, explainTiming } from "@/features/day/status";
import { Timeline } from "@/features/day/Timeline";
import { HealthBanner } from "@/features/notifications/HealthBanner";
import { useProfile } from "@/features/profile/ProfileProvider";
import { StartTrainingCard } from "@/features/training/StartTrainingCard";
import { TonightCard } from "@/features/training/TonightCard";
import { tr } from "@/i18n/tr";
import {
  AppText,
  Button,
  Card,
  Mascot,
  radius,
  Screen,
  fonts,
  spacing,
  useAppTheme,
} from "@/ui";

const TOAST_MS = 12_000;

/** Kayıt butonlarının ikonları */
const ACTION_ICONS: Record<QuickAction, SymbolViewProps["name"]> = {
  morningWoke: {
    ios: "sunrise.fill",
    android: "wb_twilight",
    web: "wb_twilight",
  },
  putDownNap: { ios: "bed.double.fill", android: "bed", web: "bed" },
  putDownNight: { ios: "moon.stars.fill", android: "bedtime", web: "bedtime" },
  fellAsleep: { ios: "zzz", android: "snooze", web: "snooze" },
  wokeUp: { ios: "sun.max.fill", android: "light_mode", web: "light_mode" },
  cancelPutDown: { ios: "arrow.uturn.backward", android: "undo", web: "undo" },
  resumeNap: { ios: "zzz", android: "snooze", web: "snooze" },
  endShortNapWait: {
    ios: "hand.raised.fill",
    android: "back_hand",
    web: "back_hand",
  },
  nightWoke: { ios: "moon.fill", android: "dark_mode", web: "dark_mode" },
  backAsleep: { ios: "zzz", android: "snooze", web: "snooze" },
};

/** Bildirim şeridindeki küçük bağlantı; dokunma alanı 44pt kalır. */
function ToastLink({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => [styles.toastLink, pressed && styles.pressed]}
    >
      <AppText variant="caption" style={styles.toastLinkText}>
        {label}
      </AppText>
    </Pressable>
  );
}

/** Ana ekran: "Şu an ne yapmalıyım?" Tek büyük buton, altta günün özeti. */
export default function NowScreen() {
  const { baby } = useProfile();
  const {
    now,
    day,
    state,
    actions,
    lastAction,
    perform,
    undo,
    retime,
    dismissLastAction,
    isSamplePlan,
  } = useDay();
  const [error, setError] = useState<string | null>(null);
  const [retimeOpen, setRetimeOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const { colors } = useAppTheme();
  const status = describeStatus(state, day.log, now);
  const explanation = baby
    ? explainTiming(state, getAge(toBirthInfo(baby), now).planAgeMonths)
    : null;

  // Kurulumdan sonraki ilk açılışta kısa tanıtım (bir kez)
  const { settings } = useData();
  useEffect(() => {
    if (settings.getTourSeen()) return;
    const timer = setTimeout(() => router.push("/tanitim"), 400);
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
      setError(
        e instanceof DayTransitionError
          ? tr.now.errors[e.code]
          : tr.now.errors.invalidTransition,
      );
    }
  };

  return (
    <Screen
      title={tr.now.greeting(baby?.name ?? "")}
      footer={
        <>
          {lastAction ? (
            <Card
              tone="soft"
              style={styles.toast}
              accessibilityLiveRegion="polite"
            >
              <AppText
                variant="caption"
                style={styles.toastText}
                numberOfLines={1}
              >
                {tr.now.saved(
                  tr.now.actions[lastAction.action],
                  tr.clock(lastAction.at),
                )}
              </AppText>
              {lastAction.action !== "cancelPutDown" &&
              lastAction.action !== "resumeNap" ? (
                <ToastLink
                  label={tr.now.changeTime}
                  onPress={() => setRetimeOpen(true)}
                />
              ) : null}
              <ToastLink label={tr.now.undo} onPress={undo} />
            </Card>
          ) : null}
          {error ? (
            <AppText tone="caution" style={styles.center}>
              {error}
            </AppText>
          ) : null}
          <Button
            label={tr.now.actions[actions.primary]}
            icon={ACTION_ICONS[actions.primary]}
            onPress={() => run(actions.primary)}
          />
          {actions.secondary.length > 0 ? (
            <View style={styles.secondary}>
              {actions.secondary.map((action) => (
                <View key={action} style={styles.secondaryItem}>
                  <Button
                    variant="soft"
                    layout="stacked"
                    label={tr.now.actions[action]}
                    icon={ACTION_ICONS[action]}
                    onPress={() => run(action)}
                  />
                </View>
              ))}
            </View>
          ) : null}
        </>
      }
    >
      <View style={styles.status}>
        <View style={styles.mascot}>
          <Mascot mood={status.mood} size={120} />
        </View>
        <AppText variant="label" style={[styles.center, styles.label]}>
          {status.label}
        </AppText>
        {status.countdownTo ? <Countdown to={status.countdownTo} /> : null}
        {status.hero ? (
          <AppText
            variant="hero"
            style={styles.center}
            accessibilityRole="text"
          >
            {status.hero}
          </AppText>
        ) : null}
        {status.unit ? (
          <AppText variant="title" style={[styles.center, styles.unit]}>
            {status.unit}
          </AppText>
        ) : null}
        {status.body ? (
          <View style={styles.bodyRow}>
            <AppText tone="secondary" style={[styles.center, styles.bodyText]}>
              {status.body}
            </AppText>
            {explanation ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={tr.now.explainTitle}
                accessibilityState={{ expanded: infoOpen }}
                onPress={() => setInfoOpen((v) => !v)}
                hitSlop={12}
                style={({ pressed }) => pressed && styles.pressed}
              >
                <SymbolView
                  name={{ ios: "info.circle", android: "info", web: "info" }}
                  size={20}
                  tintColor={colors.textSecondary}
                />
              </Pressable>
            ) : null}
          </View>
        ) : null}
        {explanation && infoOpen ? (
          <View style={styles.bubbleWrap} accessibilityLiveRegion="polite">
            <View
              style={[
                styles.bubbleTail,
                { borderBottomColor: colors.surfaceRaised },
              ]}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityHint={tr.now.explainMore}
              onPress={() =>
                router.push({
                  pathname: "/makale/[id]",
                  params: { id: "uyaniklik-penceresi" },
                })
              }
              style={[styles.bubble, { backgroundColor: colors.surfaceRaised }]}
            >
              <AppText>{explanation}</AppText>
              <AppText
                variant="caption"
                tone="secondary"
                style={styles.explainLink}
              >
                {tr.now.explainMore}
              </AppText>
            </Pressable>
          </View>
        ) : null}
      </View>

      <HealthBanner />

      <BandChangeCard dayKey={day.dayKey} />

      <ParentCheckCard
        key={`pc-${day.dayKey}`}
        dayKey={day.dayKey}
        log={day.log}
        now={now}
      />

      <TonightCard todayKey={day.dayKey} />

      <StartTrainingCard todayKey={day.dayKey} />

      {showBedtimeRoutine(day.log, state.next) ? (
        <BedtimeRoutine key={day.dayKey} dayKey={day.dayKey} />
      ) : null}

      <Timeline day={day.log} plan={state.plan} isSamplePlan={isSamplePlan} />

      {state.next.type !== "nightSleep" ? (
        <Button
          variant="text"
          label={tr.sharePlan.button}
          onPress={() =>
            void Share.share({
              message: planShareText(baby?.name ?? "", state.plan),
            }).catch(() => {})
          }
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
  bodyRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    marginTop: spacing.xs,
  },
  bodyText: { flexShrink: 1 },
  bubbleWrap: {
    alignItems: "center",
    alignSelf: "stretch",
    marginTop: spacing.sm,
  },
  bubble: {
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.xs,
    alignSelf: "stretch",
  },
  bubbleTail: {
    width: 0,
    height: 0,
    borderLeftWidth: 10,
    borderRightWidth: 10,
    borderBottomWidth: 10,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
  },
  explainLink: { textDecorationLine: "underline" },
  status: { alignItems: "center", paddingVertical: spacing.sm },
  mascot: { marginBottom: spacing.sm },
  label: { marginBottom: spacing.xs },
  // Büyük rakamların alt boşluğu geniş: birim yazısını rakama yaklaştır
  unit: { marginTop: -spacing.md },
  center: { textAlign: "center" },
  secondary: { flexDirection: "row", gap: spacing.sm },
  secondaryItem: { flex: 1 },
  toast: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    gap: spacing.xs,
  },
  toastText: { flex: 1 },
  toastLink: {
    minHeight: 36,
    justifyContent: "center",
    paddingHorizontal: spacing.sm,
  },
  toastLinkText: { fontFamily: fonts.bold, textDecorationLine: "underline" },
  pressed: { opacity: 0.6 },
});
