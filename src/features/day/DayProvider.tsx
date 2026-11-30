import { createContext, useCallback, useContext, useMemo, useState, type PropsWithChildren } from 'react';

import {
  applyEvent,
  computeNow,
  dayKeyFor,
  emptyDay,
  getActions,
  getAge,
  getPhase,
  resolveCurrentDay,
  selectBand,
  withWakeWindowOffset,
  startsNewDay,
  toEvent,
  DayTransitionError,
  isRecordedAction,
  type ActionSet,
  type DayLog,
  type DayPhase,
  type NowState,
  type PlanBand,
  type QuickAction,
  type RecordedAction,
  type StoredDayRef,
} from '@/core';
import { bundledSleepPlan } from '@/core/plan/default-plan';
import { deleteDay, getDay, getLatestDay, saveDay, toBirthInfo } from '@/data';
import { settings, useData } from '@/data/DatabaseProvider';
import { useProfile } from '@/features/profile/ProfileProvider';

import { useNow } from './useNow';

/** Bir kayıttan önceki hâl: geri almak için. log null ise o gün hiç yoktu. */
type Snapshot = { dayKey: string; log: DayLog | null };

export type LastAction = { action: RecordedAction; at: Date; before: Snapshot[] };

type DayContextValue = {
  now: Date;
  day: StoredDayRef;
  phase: DayPhase;
  band: PlanBand;
  isSamplePlan: boolean;
  state: NowState;
  actions: ActionSet;
  lastAction: LastAction | null;
  /** Kaydet. Hatalıysa DayTransitionError fırlatır. */
  perform: (action: QuickAction, at?: Date) => void;
  undo: () => void;
  /** Son kaydın saatini değiştir */
  retime: (at: Date) => void;
  dismissLastAction: () => void;
  /** Kısa uykudan sonra kaç dk beklenir (Ayarlar) */
  /** Günlük ekranında bir gün düzeltildiğinde Şimdi ekranını tazele */
  reload: () => void;
  shortNapWaitMin: number;
  setShortNapWaitMin: (minutes: number) => void;
  /** Ebeveynin uyanıklık pencerelerine eklediği dakika (Ayarlar) */
  wakeWindowOffsetMin: number;
  setWakeWindowOffsetMin: (minutes: number) => void;
};

const DayContext = createContext<DayContextValue | null>(null);

export function DayProvider({ children }: PropsWithChildren) {
  const { db } = useData();
  const { baby } = useProfile();
  const now = useNow();
  const babyId = baby?.id ?? '';

  const load = useCallback((): StoredDayRef | null => {
    const latest = babyId ? getLatestDay(db, babyId) : null;
    return latest ? { dayKey: latest.dayKey, log: latest.log } : null;
  }, [db, babyId]);

  const [latest, setLatest] = useState<StoredDayRef | null>(load);
  const [lastAction, setLastAction] = useState<LastAction | null>(null);

  const day = resolveCurrentDay(latest, now);
  // Yaş gün içinde değişmez; bant günde bir yeniden seçilir
  const todayKey = dayKeyFor(now);
  const [wakeWindowOffsetMin, setOffsetState] = useState(() => settings.getWakeWindowOffsetMin());
  const band = useMemo(() => {
    const months = baby ? getAge(toBirthInfo(baby), new Date(`${todayKey}T12:00:00`)).planAgeMonths : 0;
    return withWakeWindowOffset(selectBand(bundledSleepPlan, months), wakeWindowOffsetMin);
  }, [baby, todayKey, wakeWindowOffsetMin]);
  const setWakeWindowOffsetMin = useCallback((minutes: number) => {
    settings.setWakeWindowOffsetMin(minutes);
    setOffsetState(minutes);
  }, []);
  const [shortNapWaitMin, setWaitState] = useState(() => settings.getShortNapWaitMin());
  const [dismissed, setDismissed] = useState(() => settings.getShortNapDismissed());
  const dismissedShortNapId = dismissed?.startsWith(`${day.dayKey}/`) ? dismissed.slice(day.dayKey.length + 1) : null;
  const state = computeNow(day.log, band, now, { shortNapWaitMin, dismissedShortNapId });
  const phase = getPhase(day.log);
  const shortNapWait = state.shortNapWait;
  const actions = getActions(day.log, state.next, shortNapWait);

  const setShortNapWaitMin = useCallback((minutes: number) => {
    settings.setShortNapWaitMin(minutes);
    setWaitState(minutes);
  }, [setWaitState]);

  const snapshot = useCallback(
    (dayKey: string): Snapshot => ({ dayKey, log: getDay(db, babyId, dayKey)?.log ?? null }),
    [db, babyId],
  );

  /** Kaydı uygular; veritabanına yazmadan önce hesaplar ki hata olursa hiçbir şey değişmesin. */
  const compute = useCallback(
    (base: StoredDayRef, action: RecordedAction, at: Date): StoredDayRef => {
      if (startsNewDay(action, base.log)) {
        const dayKey = dayKeyFor(at);
        if (dayKey <= base.dayKey) {
          throw new DayTransitionError('timeBeforePrevious', 'Yeni gün bir önceki günden sonra başlamalı.');
        }
        return { dayKey, log: applyEvent(emptyDay(), toEvent(action, at, emptyDay())) };
      }
      return { dayKey: base.dayKey, log: applyEvent(base.log, toEvent(action, at, base.log)) };
    },
    [],
  );

  const perform = useCallback(
    (action: QuickAction, at: Date = new Date()) => {
      if (!babyId) return;
      if (!isRecordedAction(action)) {
        // "Kaldırdım": kayıt eklenmez, sadece bu uykunun beklemesi kapanır
        if (shortNapWait) {
          const value = `${day.dayKey}/${shortNapWait.sessionId}`;
          settings.setShortNapDismissed(value);
          setDismissed(value);
        }
        return;
      }
      const base = resolveCurrentDay(load(), at);
      const next = compute(base, action, at);
      const before = [snapshot(next.dayKey)];
      saveDay(db, babyId, next.dayKey, next.log);
      setLatest(load());
      setLastAction({ action, at, before });
    },
    [babyId, compute, db, load, snapshot, shortNapWait, day.dayKey, setDismissed],
  );

  const restore = useCallback(
    (snapshots: Snapshot[]) => {
      for (const s of snapshots) {
        if (s.log) saveDay(db, babyId, s.dayKey, s.log);
        else deleteDay(db, babyId, s.dayKey);
      }
    },
    [db, babyId],
  );

  const reload = useCallback(() => {
    setLatest(load());
    // Geçmiş bir kayıt elle düzeltildiyse son kaydın "geri al" anlık görüntüsü artık geçerli değil
    setLastAction(null);
  }, [load]);

  const undo = useCallback(() => {
    if (!lastAction) return;
    restore(lastAction.before);
    setLatest(load());
    setLastAction(null);
  }, [lastAction, load, restore]);

  const retime = useCallback(
    (at: Date) => {
      if (!lastAction) return;
      const { action, before } = lastAction;
      const after = before.map((b) => snapshot(b.dayKey));
      restore(before);
      try {
        const next = compute(resolveCurrentDay(load(), at), action, at);
        const newBefore = [snapshot(next.dayKey)];
        saveDay(db, babyId, next.dayKey, next.log);
        setLastAction({ action, at, before: newBefore });
      } catch (error) {
        // Yeni saat geçersizse kayıt eskisi gibi kalır
        restore(after);
        throw error;
      } finally {
        setLatest(load());
      }
    },
    [babyId, compute, db, lastAction, load, restore, snapshot],
  );

  const value = useMemo<DayContextValue>(
    () => ({
      now,
      day,
      phase,
      band,
      isSamplePlan: bundledSleepPlan.isSampleData,
      state,
      actions,
      lastAction,
      perform,
      undo,
      retime,
      dismissLastAction: () => setLastAction(null),
      reload,
      shortNapWaitMin,
      setShortNapWaitMin,
      wakeWindowOffsetMin,
      setWakeWindowOffsetMin,
    }),
    [now, day, phase, band, state, actions, lastAction, perform, undo, retime, reload, shortNapWaitMin, setShortNapWaitMin, wakeWindowOffsetMin, setWakeWindowOffsetMin],
  );

  return <DayContext.Provider value={value}>{children}</DayContext.Provider>;
}

export function useDay(): DayContextValue {
  const value = useContext(DayContext);
  if (!value) throw new Error('useDay, DayProvider içinde kullanılmalı.');
  return value;
}
