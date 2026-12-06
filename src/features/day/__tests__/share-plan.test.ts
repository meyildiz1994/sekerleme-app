import { applyEvent, computeNow, emptyDay, selectBand } from '@/core';
import { bundledSleepPlan } from '@/core/plan/default-plan';
import { at } from '@/core/test-utils';

import { planShareText } from '../sharePlan';

describe('bugünün planını paylaşma metni', () => {
  it('yapılan uykuları saatleriyle, sıradakileri tahmini aralıkla yazar', () => {
    let day = applyEvent(emptyDay(), { type: 'morningWoke', at: at('07:00') });
    day = applyEvent(day, { type: 'fellAsleep', at: at('09:10'), id: 'nap-1' });
    day = applyEvent(day, { type: 'wokeUp', at: at('10:20') });
    const state = computeNow(day, selectBand(bundledSleepPlan, 6), at('11:00'));
    const text = planShareText('Ada', state.plan);
    expect(text).toContain('Ada için bugünün uyku planı');
    expect(text).toContain('07:00  Sabah uyanışı');
    expect(text).toContain('✓ 09:10–10:20  1. uyku');
    expect(text).toMatch(/~\d\d:\d\d {2}2\. uyku \(\d\d:\d\d–\d\d:\d\d\)/);
    expect(text).toContain('Gece yatışı');
    expect(text).not.toContain('tıbbi tavsiye');
  });
});
