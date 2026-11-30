import { useSyncExternalStore } from 'react';

import type { TrainingState } from '@/core';
import { settings } from '@/data/DatabaseProvider';

/**
 * Uyku eğitimi durumu için küçük paylaşılan depo: Şimdi kartı ve program ekranı
 * aynı durumu görür, biri işaretleyince öteki de güncellenir.
 */
let cache: TrainingState | null | undefined;
const listeners = new Set<() => void>();

function read(): TrainingState | null {
  if (cache === undefined) cache = settings.getTraining();
  return cache;
}

export function writeTraining(next: TrainingState | null) {
  cache = next;
  settings.setTraining(next);
  listeners.forEach((l) => l());
}

/** Veriler silindiğinde (uygulama sıfırlama) önbelleği bırakır */
export function resetTrainingCache() {
  cache = undefined;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useTraining(): [TrainingState | null, (next: TrainingState | null) => void] {
  const state = useSyncExternalStore(subscribe, read, read);
  return [state, writeTraining];
}
