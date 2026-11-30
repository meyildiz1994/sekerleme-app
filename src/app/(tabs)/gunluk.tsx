import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { addDays, lastSevenDays } from '@/core';
import { useDay } from '@/features/day/DayProvider';
import { DayView, type EditTarget } from '@/features/log/DayView';
import { AddNapSheet } from '@/features/log/AddNapSheet';
import { EditEntrySheet } from '@/features/log/EditEntrySheet';
import { dayLabel } from '@/features/log/format';
import { PlanView } from '@/features/log/PlanView';
import { ShareableWeek } from '@/features/log/ShareWeek';
import { useMonetization } from '@/features/monetization/MonetizationProvider';
import { useLogData } from '@/features/log/useLogData';
import { WeekView } from '@/features/log/WeekView';
import { ConsistencyChart } from '@/features/log/ConsistencyChart';
import { PremiumLock } from '@/features/monetization/PremiumLock';
import { usePremium } from '@/features/monetization/PremiumProvider';
import { tr } from '@/i18n/tr';
import { AppText, IconButton, Screen, Segmented, spacing } from '@/ui';

type View_ = 'day' | 'week' | 'plan';

const VIEWS: { value: View_; label: string }[] = [
  { value: 'day', label: tr.log.views.day },
  { value: 'week', label: tr.log.views.week },
  { value: 'plan', label: tr.log.views.plan },
];

export default function LogScreen() {
  const { has } = usePremium();
  const [view, setView] = useState<View_>('day');
  // null: her zaman bugünü (ya da süren günü) göster
  const [pickedKey, setPickedKey] = useState<string | null>(null);
  const [editing, setEditing] = useState<EditTarget | null>(null);
  const [adding, setAdding] = useState(false);
  const todayKey = useDay().day.dayKey;
  const { maybeShowAd } = useMonetization();
  // Günlük'e geçiş bir gezinme anıdır; kurallar uygunsa reklam burada gösterilir
  useFocusEffect(
    useCallback(() => {
      maybeShowAd('logOpened');
    }, [maybeShowAd]),
  );
  const selectedKey = pickedKey && pickedKey < todayKey ? pickedKey : todayKey;
  const { days, summaries, bandFor, save } = useLogData(selectedKey);

  const step = view === 'week' ? 7 : 1;
  const move = (delta: number) => {
    const next = addDays(selectedKey, delta * step);
    setPickedKey(next >= todayKey ? null : next);
  };
  const log = days.find((d) => d.dayKey === selectedKey)?.log ?? null;
  const summary = summaries.find((s) => s.dayKey === selectedKey) ?? null;
  const rangeLabel =
    view === 'week'
      ? `${dayLabel(addDays(selectedKey, -6), todayKey)} – ${dayLabel(selectedKey, todayKey)}`
      : dayLabel(selectedKey, todayKey);

  return (
    <Screen title={tr.log.title}>
      <Segmented options={VIEWS} value={view} onChange={setView} />

      {view !== 'plan' ? (
        <View style={styles.nav}>
          <IconButton
            icon={{ ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' }}
            label={view === 'week' ? tr.log.previousWeek : tr.log.previousDay}
            onPress={() => move(-1)}
          />
          <AppText variant="label" style={styles.navLabel} numberOfLines={1}>
            {rangeLabel}
          </AppText>
          <View
            style={selectedKey >= todayKey ? styles.hidden : undefined}
            pointerEvents={selectedKey >= todayKey ? 'none' : 'auto'}
            accessibilityElementsHidden={selectedKey >= todayKey}>
            <IconButton
              icon={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
              label={view === 'week' ? tr.log.nextWeek : tr.log.nextDay}
              onPress={() => move(1)}
            />
          </View>
        </View>
      ) : null}

      {view === 'day' ? <DayView log={log} summary={summary} onEdit={setEditing} onAddNap={() => setAdding(true)} /> : null}
      {view === 'week' ? (
        <ShareableWeek title={rangeLabel}>
          <WeekView entries={lastSevenDays(summaries, selectedKey)} band={bandFor(selectedKey)} selectedKey={selectedKey} />
        </ShareableWeek>
      ) : null}
      {view === 'week' ? (
        has('charts') ? (
          <ConsistencyChart entries={lastSevenDays(summaries, selectedKey)} />
        ) : (
          <PremiumLock feature="charts" />
        )
      ) : null}
      {view === 'plan' ? <PlanView /> : null}

      {log ? (
        <EditEntrySheet
          target={editing}
          log={log}
          onSave={(next) => save(selectedKey, next)}
          onClose={() => setEditing(null)}
        />
      ) : null}
      {log ? (
        <AddNapSheet visible={adding} log={log} onSave={(next) => save(selectedKey, next)} onClose={() => setAdding(false)} />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  nav: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  navLabel: { flex: 1, textAlign: 'center' },
  hidden: { opacity: 0 },
});
