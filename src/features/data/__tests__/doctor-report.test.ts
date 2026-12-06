import { applyEvent, buildDoctorReport, emptyDay, getAge, selectBand, summarizeDays, type DayEvent, type DayLog } from '@/core';
import { bundledSleepPlan } from '@/core/plan/default-plan';
import { at } from '@/core/test-utils';

import { doctorReportHtml, escapeHtml, longDate } from '../doctorReport';

const run = (events: DayEvent[]) => events.reduce(applyEvent, emptyDay() as DayLog);
const band = () => selectBand(bundledSleepPlan, 6);

// 28 ve 29 Kasım tam günler, 30 Kasım bugün (gece sürüyor)
const logs = [
  {
    dayKey: '2026-11-28',
    log: run([
      { type: 'morningWoke', at: at('07:00', -2) },
      { type: 'putDown', at: at('09:20', -2), kind: 'nap', id: 'a1' },
      { type: 'fellAsleep', at: at('09:30', -2) },
      { type: 'wokeUp', at: at('10:30', -2) },
      { type: 'putDown', at: at('19:20', -2), kind: 'night', id: 'a2' },
      { type: 'fellAsleep', at: at('19:30', -2) },
      { type: 'nightWoke', at: at('02:00', -1) },
      { type: 'backAsleep', at: at('02:20', -1) },
    ]),
  },
  {
    dayKey: '2026-11-29',
    log: run([
      { type: 'morningWoke', at: at('06:30', -1) },
      { type: 'putDown', at: at('19:50', -1), kind: 'night', id: 'b1' },
      { type: 'fellAsleep', at: at('20:00', -1) },
    ]),
  },
  {
    dayKey: '2026-11-30',
    log: run([
      { type: 'morningWoke', at: at('07:00') },
      { type: 'putDown', at: at('19:30'), kind: 'night', id: 'c1' },
      { type: 'fellAsleep', at: at('19:40') },
    ]),
  },
];

const report = buildDoctorReport(summarizeDays(logs, band, at('21:00')), logs, { fromKey: '2026-11-17', toKey: '2026-11-30' });

describe('doktor özeti', () => {
  it('ortalamaları sadece gecesi kapanmış günlerden hesaplar', () => {
    expect(report.daysLogged).toBe(3);
    expect(report.completeDays).toBe(2);
    // 28: 60 dk gündüz + 19:30–06:30 (660) − 20 uyanma = 700; 29: 0 + 20:00–07:00 = 660
    expect(report.days[0]).toMatchObject({ nightWakings: 1, nightSleepMin: 640, totalSleepMin: 700, complete: true });
    expect(report.averages.totalSleepMin).toBe(680);
    expect(report.averages.naps).toBe(0.5);
    expect(report.averages.nightWakings).toBe(0.5);
    expect(report.longestNightMin).toBe(660);
    // Yatış: 19:30, 20:00, 19:40 → 19:43; uyanış: 07:00, 06:30, 07:00 → 06:50
    expect(report.averages.bedtime).toBe(19 * 60 + 43);
    expect(report.averages.morningWake).toBe(6 * 60 + 50);
  });

  it('HTML: bebek adı kaçışlanır, tarih aralığı ve uyarı yazılır', () => {
    const baby = { name: '<Ada>', birthDate: '2026-05-10', dueDate: null };
    const html = doctorReportHtml(report, { ...baby, age: getAge(baby, at('12:00')) }, at('12:00'));
    expect(html).toContain('&lt;Ada&gt;');
    expect(html).not.toContain('<Ada>');
    expect(html).toContain('17 Kasım 2026 – 30 Kasım 2026 · 3 gün kayıt');
    expect(html).toContain('11 sa 20 dk');
    expect(html).toContain('19:43');
    expect(html).toContain('tıbbi tavsiye yerine geçmez');
  });

  it('HTML: tadım bölümü, reaksiyonlu satır ve başlık', () => {
    const baby = { name: 'Ada', birthDate: '2026-05-10', dueDate: null };
    const age = getAge(baby, at('12:00'));
    const foods = [
      { id: 'havuc', name: 'Havuç', group: 'vegetable', fromMonth: 6, serve: '' },
      { id: 'yumurta', name: 'Yumurta', group: 'protein', fromMonth: 7, allergen: 'egg', serve: '' },
    ] as const;
    const tastings = {
      yumurta: { firstAt: at('09:00').getTime(), reaction: 'reaction' as const, note: '<kızarıklık>' },
      havuc: { firstAt: at('09:00', -3).getTime(), reaction: 'liked' as const },
      bilinmeyen: { firstAt: 0, reaction: null },
    };
    const html = doctorReportHtml(report, { ...baby, age }, at('12:00'), { tastings, foods });
    expect(html).toContain('Uyku ve ek gıda özeti');
    expect(html).toContain('Ek gıda tadımları');
    expect(html).toContain('2 besin denendi · 1 besinde reaksiyon işaretlendi');
    expect(html.indexOf('Havuç')).toBeLessThan(html.indexOf('Yumurta'));
    expect(html).toContain('&lt;kızarıklık&gt;');
    expect(html).toContain('class="strong warn"');

    const empty = doctorReportHtml(report, { ...baby, age }, at('12:00'), { tastings: {}, foods });
    expect(empty).not.toContain('Ek gıda tadımları');
    expect(empty).toContain('<h1>Uyku özeti</h1>');
  });

  it('yardımcılar', () => {
    expect(escapeHtml(`a&"'`)).toBe('a&amp;&quot;&#39;');
    expect(longDate('2026-02-01')).toBe('1 Şubat 2026');
  });
});
