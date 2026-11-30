import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { currentTrainingDay, isStepDone, toggleStep } from '@/core';
import { stepsFor, trainingDay, TRAINING_TEXT as T } from '@/content/training';
import { usePremium } from '@/features/monetization/PremiumProvider';
import { AppText, Button, Card, spacing } from '@/ui';

import { StepList } from './StepList';
import { useTraining } from './useTraining';

/** Şimdi ekranında: program sürerken o günün adımları, buradan da işaretlenebilir */
export function TonightCard({ todayKey }: { todayKey: string }) {
  const [state, setState] = useTraining();
  const { has } = usePremium();
  if (!state || state.pausedSince) return null;
  const n = currentTrainingDay(state, todayKey);
  const day = trainingDay(n);
  if (!day || (n > 1 && !has('sleepTraining'))) return null;
  const steps = stepsFor(day, state.method);
  const done = steps.filter((s) => isStepDone(state, n, s.id)).length;

  return (
    <Card>
      <View style={styles.header}>
        <AppText variant="heading" style={styles.flex}>
          {T.tonightTitle}
        </AppText>
        <AppText variant="label" tone="secondary">
          {T.tonightProgress(done, steps.length)}
        </AppText>
      </View>
      <AppText tone="secondary">
        {T.dayLabel(n)} · {day.title}
      </AppText>
      <StepList
        steps={steps}
        isDone={(id) => isStepDone(state, n, id)}
        onToggle={(id) => setState(toggleStep(state, n, id))}
      />
      <Button variant="text" label={T.openProgram} onPress={() => router.push('/egitim')} />
    </Card>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flex: { flex: 1 },
});
