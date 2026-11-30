import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { addDays, shouldAskParent, type DayLog } from '@/core';
import { getDay } from '@/data';
import { settings, useData } from '@/data/DatabaseProvider';
import { useProfile } from '@/features/profile/ProfileProvider';
import { tr } from '@/i18n/tr';
import { AppText, Button, Card, Mascot, radius, spacing, useAppTheme } from '@/ui';

type Answer = keyof typeof tr.parentCheck.options;
const ANSWERS: Answer[] = ['good', 'tired', 'struggling'];

/** Lokum ebeveyne hâlini sorar. Yargılamaz, bilgi vermez; sadece nazik bir hatırlatma ve gerekirse yardım yönlendirmesi. */
export function ParentCheckCard({ dayKey, log, now }: { dayKey: string; log: DayLog; now: Date }) {
  const { colors } = useAppTheme();
  const { db } = useData();
  const { baby } = useProfile();
  const [answeredDay, setAnsweredDay] = useState(() => settings.getParentCheckDay());
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [closed, setClosed] = useState(false);

  const previous = useMemo(
    () => (baby ? (getDay(db, baby.id, addDays(dayKey, -1))?.log ?? null) : null),
    [db, baby, dayKey],
  );
  const night = previous?.sessions.at(-1);
  const hardNight = night?.kind === 'night' && (night.wakings?.length ?? 0) >= 2;

  if (closed) return null;
  if (!answer && !shouldAskParent(log, previous, dayKey, now, answeredDay)) return null;

  const choose = (a: Answer) => {
    setAnswer(a);
    settings.setParentCheckDay(dayKey);
    setAnsweredDay(dayKey);
  };

  return (
    <Card style={styles.card}>
      <View style={styles.head}>
        <Mascot mood={answer === 'good' ? 'happy' : 'waving'} size={64} />
        <View style={styles.flex}>
          <AppText variant="heading">{tr.parentCheck.title}</AppText>
          {hardNight && !answer ? (
            <AppText variant="caption" tone="secondary">
              {tr.parentCheck.hardNight}
            </AppText>
          ) : null}
        </View>
      </View>
      {answer ? (
        <>
          <AppText accessibilityLiveRegion="polite">{tr.parentCheck.replies[answer]}</AppText>
          <Button variant="text" label={tr.parentCheck.close} onPress={() => setClosed(true)} />
        </>
      ) : (
        <View style={styles.options}>
          {ANSWERS.map((a) => (
            <Pressable
              key={a}
              accessibilityRole="button"
              onPress={() => choose(a)}
              style={({ pressed }) => [styles.option, { backgroundColor: colors.surfaceRaised }, pressed && styles.pressed]}>
              <AppText variant="label" style={styles.center}>
                {tr.parentCheck.options[a]}
              </AppText>
            </Pressable>
          ))}
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  flex: { flex: 1, gap: 2 },
  options: { gap: spacing.xs },
  option: { minHeight: 48, borderRadius: radius.pill, justifyContent: 'center', paddingHorizontal: spacing.md },
  center: { textAlign: 'center' },
  pressed: { opacity: 0.6 },
});
