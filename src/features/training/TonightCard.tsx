import { router } from 'expo-router';

import { currentTrainingDay } from '@/core';
import { stepsFor, trainingDay, TRAINING_TEXT as T } from '@/content/training';
import { usePremium } from '@/features/monetization/PremiumProvider';
import { AppText, Button, Card } from '@/ui';

import { StepList } from './StepList';
import { useTraining } from './useTraining';

/** Şimdi ekranında: program sürerken o günün kuralları */
export function TonightCard({ todayKey }: { todayKey: string }) {
  const [state] = useTraining();
  const { has } = usePremium();
  if (!state || state.pausedSince) return null;
  const n = currentTrainingDay(state, todayKey);
  const day = trainingDay(n);
  if (!day || !has('sleepTraining')) return null;
  const steps = stepsFor(day, state.method);

  return (
    <Card>
      <AppText variant="heading">{T.tonightTitle}</AppText>
      <AppText tone="secondary">
        {T.dayLabel(n)} · {day.title}
      </AppText>
      <StepList steps={steps} compact />
      <Button variant="text" label={T.openProgram} onPress={() => router.push('/egitim')} />
    </Card>
  );
}
