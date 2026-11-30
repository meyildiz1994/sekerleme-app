import type { ExportedData } from '@/data';
import { tr } from '@/i18n/tr';

export const EXPORT_FORMAT = 1;

function iso(date: Date | null): string | null {
  return date ? date.toISOString() : null;
}

/** Makinece okunabilir tam kopya (KVKK veri taşınabilirliği) */
export function toExportJson(data: ExportedData): string {
  return JSON.stringify(
    {
      app: tr.appName,
      format: EXPORT_FORMAT,
      exportedAt: iso(data.exportedAt),
      baby: data.baby ? { name: data.baby.name, birthDate: data.baby.birthDate, dueDate: data.baby.dueDate } : null,
      days: data.days.map((day) => ({
        date: day.dayKey,
        morningWakeAt: iso(day.log.morningWakeAt),
        sleeps: day.log.sessions.map((s) => ({
          kind: s.kind,
          putDownAt: iso(s.putDownAt),
          asleepAt: iso(s.asleepAt),
          wokeAt: iso(s.wokeAt),
          ...(s.place ? { place: s.place } : {}),
          ...(s.tags?.length ? { tags: s.tags } : {}),
          ...(s.wakings?.length
            ? { wakings: s.wakings.map((w) => ({ at: iso(w.at), backAsleepAt: iso(w.backAsleepAt) })) }
            : {}),
        })),
      })),
      consents: data.consents.map((c) => ({ kind: c.kind, version: c.version, granted: c.granted, at: iso(c.at) })),
      ...(data.foodTastings && Object.keys(data.foodTastings).length
        ? {
            foodTastings: Object.entries(data.foodTastings).map(([food, t]) => ({
              food,
              firstAt: iso(new Date(t.firstAt)),
              reaction: t.reaction,
            })),
          }
        : {}),
    },
    null,
    2,
  );
}

function pad(n: number) {
  return String(n).padStart(2, '0');
}

/** "30.11.2026 07:05" */
export function formatDateTime(date: Date | null): string {
  if (!date) return '';
  return `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()} ${tr.clock(date)}`;
}

/** "2026-11-30" → "30.11.2026" */
function formatDayKey(key: string): string {
  const [y, m, d] = key.split('-');
  return `${d}.${m}.${y}`;
}

function cell(value: string | number): string {
  const text = String(value);
  return /[;"\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/**
 * Tablo programlarında açılabilen uyku listesi. Türkçe Excel için ";" ayraç ve UTF-8 BOM.
 * Her satır bir kayıt: sabah uyanışı ya da bir uyku.
 */
export function toSessionsCsv(data: ExportedData): string {
  const t = tr.settings.data.csv;
  const rows: (string | number)[][] = [[t.day, t.kind, t.putDown, t.asleep, t.woke, t.minutes, t.place, t.tags]];
  for (const day of data.days) {
    const date = formatDayKey(day.dayKey);
    if (day.log.morningWakeAt) rows.push([date, t.morningWake, '', '', formatDateTime(day.log.morningWakeAt), '', '', '']);
    for (const s of day.log.sessions) {
      const minutes = s.asleepAt && s.wokeAt ? Math.round((s.wokeAt.getTime() - s.asleepAt.getTime()) / 60000) : '';
      rows.push([
        date,
        s.kind === 'night' ? t.night : t.nap,
        formatDateTime(s.putDownAt),
        formatDateTime(s.asleepAt),
        formatDateTime(s.wokeAt),
        minutes,
        s.place ? tr.log.details.places[s.place] : '',
        (s.tags ?? []).map((x) => tr.log.details.tagNames[x]).join(', '),
      ]);
      for (const w of s.wakings ?? []) {
        const awake = w.backAsleepAt ? Math.round((w.backAsleepAt.getTime() - w.at.getTime()) / 60000) : '';
        rows.push([date, t.nightWaking, '', formatDateTime(w.backAsleepAt), formatDateTime(w.at), awake, '', '']);
      }
    }
  }
  return '﻿' + rows.map((r) => r.map(cell).join(';')).join('\r\n') + '\r\n';
}

/** "sekerleme-veriler-2026-11-30" */
export function exportFileBase(now: Date): string {
  return `sekerleme-veriler-${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}
