import { addDays } from '@/core';
import { tr } from '@/i18n/tr';

/** "Bugün", "Dün" ya da "28 Kasım Cuma" */
export function dayLabel(dayKey: string, todayKey: string): string {
  if (dayKey === todayKey) return tr.log.today;
  if (dayKey === addDays(todayKey, -1)) return tr.log.yesterday;
  const d = new Date(`${dayKey}T12:00:00`);
  return `${d.getDate()} ${tr.months[d.getMonth()]} ${tr.log.weekdaysLong[d.getDay()]}`;
}

export function weekdayShort(dayKey: string): string {
  return tr.log.weekdays[new Date(`${dayKey}T12:00:00`).getDay()];
}

export function durationOrNone(minutes: number | null): string {
  return minutes === null ? tr.log.none : tr.duration(minutes);
}
