import { asc, eq } from 'drizzle-orm';

import type { BabyBirthInfo } from '@/core';

import { babies } from '../schema';
import { createId, type AppDatabase } from '../types';

export type Baby = {
  id: string;
  name: string;
  /** YYYY-AA-GG */
  birthDate: string;
  dueDate: string | null;
};

export type BabyInput = Omit<Baby, 'id'>;

const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/;

function assertDateKey(value: string | null, field: string) {
  if (value !== null && !DATE_KEY.test(value)) {
    throw new Error(`${field} YYYY-AA-GG biçiminde olmalı.`);
  }
}

/** MVP'de tek bebek var; ilk kaydedilen bebek kullanılır. */
export function getBaby(db: AppDatabase): Baby | null {
  const row = db.select().from(babies).orderBy(asc(babies.createdAt)).limit(1).get();
  return row ? { id: row.id, name: row.name, birthDate: row.birthDate, dueDate: row.dueDate } : null;
}

export function saveBaby(db: AppDatabase, input: BabyInput, now = new Date()): Baby {
  assertDateKey(input.birthDate, 'Doğum tarihi');
  assertDateKey(input.dueDate, 'Beklenen doğum tarihi');
  const existing = getBaby(db);
  if (existing) {
    db.update(babies).set({ ...input, updatedAt: now }).where(eq(babies.id, existing.id)).run();
    return { ...existing, ...input };
  }
  const baby: Baby = { id: createId('baby'), ...input };
  db.insert(babies).values({ ...baby, createdAt: now, updatedAt: now }).run();
  return baby;
}

/** Çekirdekteki yaş hesabına verilecek bilgi */
export function toBirthInfo(baby: Baby): BabyBirthInfo {
  return { birthDate: baby.birthDate, dueDate: baby.dueDate };
}
