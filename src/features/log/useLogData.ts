import { useCallback, useMemo, useState } from 'react';

import { addDays, getAge, selectBand, summarizeDays, type DayLog, type DaySummary, type PlanBand } from '@/core';
import { bundledSleepPlan } from '@/core/plan/default-plan';
import { listDays, saveDay, toBirthInfo, type StoredDay } from '@/data';
import { useData } from '@/data/DatabaseProvider';
import { useDay } from '@/features/day/DayProvider';
import { useProfile } from '@/features/profile/ProfileProvider';

/**
 * Günlük ekranının verisi: `endKey` dahil son 7 gün (+ geceyi kapatmak için ertesi gün).
 * Okumalar senkron; bir gün düzeltilince hem burası hem Şimdi ekranı tazelenir.
 */
export function useLogData(endKey: string) {
  const { db } = useData();
  const { baby } = useProfile();
  const { now, day: current, reload } = useDay();
  const babyId = baby?.id ?? '';
  const [version, setVersion] = useState(0);

  const bandFor = useCallback(
    (dayKey: string): PlanBand => {
      const months = baby ? getAge(toBirthInfo(baby), new Date(`${dayKey}T12:00:00`)).planAgeMonths : 0;
      return selectBand(bundledSleepPlan, months);
    },
    [baby],
  );

  const days: StoredDay[] = useMemo(
    () => (babyId ? listDays(db, babyId, addDays(endKey, -6), addDays(endKey, 1)) : []),
    // current.log: Şimdi ekranında yeni kayıt girildiğinde liste de güncellensin
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [db, babyId, endKey, version, current.log],
  );

  const summaries: DaySummary[] = useMemo(
    () => summarizeDays(days, bandFor, now).filter((s) => s.dayKey <= endKey),
    [days, bandFor, now, endKey],
  );

  const save = useCallback(
    (dayKey: string, log: DayLog) => {
      saveDay(db, babyId, dayKey, log);
      setVersion((v) => v + 1);
      reload();
    },
    [db, babyId, reload],
  );

  return { days, summaries, bandFor, save };
}
