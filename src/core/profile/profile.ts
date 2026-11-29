/**
 * Bebek profili kuralları (saf fonksiyonlar). Ekran yalnızca buradaki hata kodlarını gösterir.
 */
import { DAYS_PER_MONTH, getAge, type AgeInfo } from '../age/age';
import { localDateKey } from '../time';

/** Uygulamanın kapsadığı yaş: 0-36 ay */
export const MAX_AGE_MONTHS = 36;
/** Beklenen doğum tarihi en fazla bu kadar gün sonra olabilir (yaklaşık 22. hafta doğumu) */
export const MAX_PREMATURITY_DAYS = 18 * 7;
export const MAX_NAME_LENGTH = 40;

export type BabyProfileInput = {
  name: string;
  /** YYYY-AA-GG; seçilmediyse null */
  birthDate: string | null;
  isPreterm: boolean;
  dueDate: string | null;
};

export type ProfileErrorCode =
  | 'birthDateRequired'
  | 'birthDateInFuture'
  | 'olderThanSupported'
  | 'dueDateRequired'
  | 'dueDateNotAfterBirth'
  | 'dueDateTooFar'
  | 'nameTooLong';

export type ProfileValidation =
  | { ok: true; value: { name: string; birthDate: string; dueDate: string | null }; age: AgeInfo }
  | { ok: false; errors: Partial<Record<'name' | 'birthDate' | 'dueDate', ProfileErrorCode>> };

function dayDiff(fromKey: string, toKey: string): number {
  const [a, b] = [fromKey, toKey].map((k) => {
    const [y, m, d] = k.split('-').map(Number);
    return Date.UTC(y, m - 1, d);
  });
  return Math.round((b - a) / 86_400_000);
}

export function validateBabyProfile(input: BabyProfileInput, now: Date): ProfileValidation {
  const errors: Partial<Record<'name' | 'birthDate' | 'dueDate', ProfileErrorCode>> = {};
  const name = input.name.trim();
  const todayKey = localDateKey(now);

  if (name.length > MAX_NAME_LENGTH) errors.name = 'nameTooLong';

  if (!input.birthDate) {
    errors.birthDate = 'birthDateRequired';
  } else if (input.birthDate > todayKey) {
    errors.birthDate = 'birthDateInFuture';
  }

  const dueDate = input.isPreterm ? input.dueDate : null;
  if (input.isPreterm && input.birthDate) {
    if (!dueDate) errors.dueDate = 'dueDateRequired';
    else if (dueDate <= input.birthDate) errors.dueDate = 'dueDateNotAfterBirth';
    else if (dayDiff(input.birthDate, dueDate) > MAX_PREMATURITY_DAYS) errors.dueDate = 'dueDateTooFar';
  }

  if (!errors.birthDate && input.birthDate) {
    const age = getAge({ birthDate: input.birthDate, dueDate }, now);
    if (age.chronologicalMonths >= MAX_AGE_MONTHS) errors.birthDate = 'olderThanSupported';
  }

  if (Object.keys(errors).length > 0 || !input.birthDate) return { ok: false, errors };
  const value = { name, birthDate: input.birthDate, dueDate };
  return { ok: true, value, age: getAge(value, now) };
}

/** Gün sayısını "x ay y gün" parçalarına ayırır (takvim aylarına göre değil, ortalama ayla). */
export function splitAge(days: number): { months: number; days: number } {
  const months = Math.floor(days / DAYS_PER_MONTH);
  return { months, days: Math.floor(days - months * DAYS_PER_MONTH) };
}
