/**
 * Doktor için tek sayfalık uyku özeti: rapor verisinden yazdırılabilir HTML (A4).
 * Renkler açık temadan; sistem yazı tipi (PDF'e yazı tipi gömmeye gerek kalmasın).
 */
import { DAYS_PER_MONTH, type AgeInfo, type DoctorReport } from '@/core';
import { tr } from '@/i18n/tr';
import { colors } from '@/ui/tokens';

const t = tr.report;
const c = colors.light;

const pad = (n: number) => String(n).padStart(2, '0');

export function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]!);
}

/** "2026-11-30" → "30 Kasım 2026" */
export function longDate(key: string): string {
  const [y, m, d] = key.split('-').map(Number);
  return `${d} ${tr.months[m - 1]} ${y}`;
}

/** "2026-11-30" → "30.11 Pzt" */
function shortDay(key: string): string {
  const d = new Date(`${key}T12:00:00`);
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)} ${tr.log.weekdays[d.getDay()]}`;
}

const clockOfMinutes = (m: number) => {
  const x = ((Math.round(m) % 1440) + 1440) % 1440;
  return `${pad(Math.floor(x / 60))}:${pad(x % 60)}`;
};
const clock = (d: Date | null) => (d ? tr.clock(d) : '–');
const dur = (m: number | null) => (m === null ? '–' : tr.duration(Math.round(m)));
const num = (n: number | null) => (n === null ? '–' : String(n).replace('.', ','));

export type ReportBaby = { name: string; birthDate: string; dueDate: string | null; age: AgeInfo };

export function doctorReportHtml(report: DoctorReport, baby: ReportBaby, createdAt: Date): string {
  const a = report.averages;
  const ageDays = Math.floor(baby.age.chronologicalDays - baby.age.chronologicalMonths * DAYS_PER_MONTH);
  const age =
    t.ageValue(baby.age.chronologicalMonths, Math.max(0, Math.round(ageDays))) +
    (baby.age.isCorrected ? ` (${t.correctedAge(baby.age.planAgeMonths)})` : '');

  const stat = (label: string, value: string) =>
    `<div class="stat"><div class="label">${label}</div><div class="value">${value}</div></div>`;

  const rows = report.days
    .map(
      (d) => `<tr>
        <td>${shortDay(d.dayKey)}</td>
        <td>${clock(d.morningWakeAt)}</td>
        <td>${d.napCount ? t.napsValue(d.napCount, dur(d.daySleepMin)) : '–'}</td>
        <td>${clock(d.bedtimeAt)}</td>
        <td>${d.complete ? dur(d.nightSleepMin) : d.bedtimeAt ? t.incomplete : '–'}</td>
        <td>${d.bedtimeAt ? d.nightWakings : '–'}</td>
        <td class="strong">${d.complete ? dur(d.totalSleepMin) : '–'}</td>
      </tr>`,
    )
    .join('');

  const name = baby.name.trim() ? escapeHtml(baby.name.trim()) : '–';
  const created = `${createdAt.getDate()} ${tr.months[createdAt.getMonth()]} ${createdAt.getFullYear()}, ${tr.clock(createdAt)}`;

  return `<!DOCTYPE html>
<html lang="tr"><head><meta charset="utf-8" />
<title>${t.title}</title>
<style>
  @page { size: A4; margin: 14mm 14mm 12mm; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: -apple-system, 'Helvetica Neue', Roboto, Arial, sans-serif; color: ${c.text}; font-size: 10.5pt; line-height: 1.35; }
  header { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2px solid ${c.accent}; padding-bottom: 8px; }
  h1 { font-size: 20pt; margin: 0; }
  .sub { color: ${c.textSecondary}; font-size: 9.5pt; }
  .brand { text-align: right; color: ${c.textSecondary}; font-size: 9pt; }
  .info { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px 16px; margin: 12px 0 4px; }
  .info .label, .stat .label { color: ${c.textSecondary}; font-size: 8.5pt; }
  .info .value { font-weight: 600; }
  h2 { font-size: 12pt; margin: 14px 0 2px; }
  .note { color: ${c.textSecondary}; font-size: 8.5pt; margin: 0 0 6px; }
  .stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
  .stat { background: ${c.primarySoft}; border-radius: 8px; padding: 6px 8px; }
  .stat .value { font-size: 12.5pt; font-weight: 700; }
  table { width: 100%; border-collapse: collapse; font-size: 9pt; }
  th { text-align: left; color: ${c.textSecondary}; font-weight: 600; font-size: 8.5pt; border-bottom: 1px solid ${c.border}; padding: 4px 4px; }
  td { padding: 3.5px 4px; border-bottom: 1px solid ${c.border}; }
  td.strong { font-weight: 700; }
  .lines div { border-bottom: 1px solid ${c.border}; height: 20px; }
  footer { margin-top: 12px; color: ${c.textSecondary}; font-size: 8pt; }
</style></head>
<body>
  <header>
    <div><h1>${t.title}</h1><div class="sub">${t.subtitle}</div></div>
    <div class="brand">Şekerleme · Uyku, Ek Gıda, Ninni<br />${created}</div>
  </header>

  <div class="info">
    <div><div class="label">${t.baby}</div><div class="value">${name}</div></div>
    <div><div class="label">${t.birthDate}</div><div class="value">${longDate(baby.birthDate)}</div></div>
    <div><div class="label">${t.age}</div><div class="value">${age}</div></div>
    ${baby.dueDate ? `<div><div class="label">${t.dueDate}</div><div class="value">${longDate(baby.dueDate)}</div></div>` : ''}
    <div style="grid-column: span 2"><div class="label">${t.period}</div><div class="value">${t.periodValue(longDate(report.fromKey), longDate(report.toKey), report.daysLogged)}</div></div>
  </div>

  <h2>${t.averagesTitle}</h2>
  <p class="note">${t.averagesNote(report.completeDays)}${report.recommendedTotalHours ? ' · ' + t.recommended(report.recommendedTotalHours.min, report.recommendedTotalHours.max) : ''}</p>
  <div class="stats">
    ${stat(t.total, dur(a.totalSleepMin))}
    ${stat(t.night, dur(a.nightSleepMin))}
    ${stat(t.day, dur(a.daySleepMin))}
    ${stat(t.naps, num(a.naps))}
    ${stat(t.wakings, num(a.nightWakings))}
    ${stat(t.bedtime, a.bedtime === null ? '–' : clockOfMinutes(a.bedtime))}
    ${stat(t.morningWake, a.morningWake === null ? '–' : clockOfMinutes(a.morningWake))}
    ${stat(t.longestNight, dur(report.longestNightMin))}
  </div>

  <h2>${t.tableTitle}</h2>
  <table>
    <thead><tr>${Object.values(t.cols).map((h) => `<th>${h}</th>`).join('')}</tr></thead>
    <tbody>${rows}</tbody>
  </table>

  <h2>${t.questions}</h2>
  <div class="lines"><div></div><div></div><div></div></div>

  <footer>${t.source} ${tr.medicalDisclaimer}</footer>
</body></html>`;
}
