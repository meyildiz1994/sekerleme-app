import type { PlannedDay } from '@/core';
import { tr } from '@/i18n/tr';

/** Eşe/bakıcıya gönderilecek düz metin: bugünkü uykular ve plan. WhatsApp gibi uygulamalarda okunaklı kalır. */
export function planShareText(name: string, plan: PlannedDay): string {
  const t = tr.sharePlan;
  const lines = [t.heading(name), ''];
  lines.push(`${plan.isEstimate ? '~' : ''}${tr.clock(plan.dayStart)}  ${t.morning}`);
  for (const nap of plan.naps) {
    const label = nap.isCatnap ? t.catnap : t.nap(nap.index);
    const s = nap.session;
    if (nap.status === 'done' && s?.asleepAt && s.wokeAt) {
      lines.push(`✓ ${tr.clock(s.asleepAt)}–${tr.clock(s.wokeAt)}  ${label}`);
    } else if (nap.status === 'inProgress' && s?.asleepAt) {
      lines.push(`${tr.clock(s.asleepAt)}  ${label} (${t.sleeping})`);
    } else {
      lines.push(`~${tr.clock(nap.target)}  ${label} (${tr.clock(nap.windowStart)}–${tr.clock(nap.windowEnd)})`);
    }
  }
  lines.push(`~${tr.clock(plan.bedtime.target)}  ${t.bedtime} (${tr.clock(plan.bedtime.windowStart)}–${tr.clock(plan.bedtime.windowEnd)})`);
  lines.push('', t.footer, tr.medicalDisclaimer);
  return lines.join('\n');
}
