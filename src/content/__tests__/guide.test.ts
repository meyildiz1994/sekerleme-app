import { AGE_FILTERS, articlesFor } from '@/core';
import { tr } from '@/i18n/tr';

import { BUNDLED_GUIDE, GUIDE_PACK_URL } from '../guide';

describe('paketle gelen Rehber içeriği', () => {
  it('geçerli ve yayın içeriği (örnek değil)', () => {
    expect(BUNDLED_GUIDE.sample).toBe(false);
    expect(GUIDE_PACK_URL.startsWith('https://')).toBe(true);
  });

  it('her yaş aralığında en az iki makale var', () => {
    for (const filter of AGE_FILTERS) {
      expect(articlesFor(BUNDLED_GUIDE, filter).length).toBeGreaterThanOrEqual(2);
    }
  });

  it('güvenli uyku makalesi ilk yıl için ve güvenlik notu içeriyor', () => {
    const safe = BUNDLED_GUIDE.articles.find((a) => a.id === 'guvenli-uyku');
    expect(safe).toBeDefined();
    expect(safe!.body.some((b) => b.type === 'callout' && b.tone === 'safety')).toBe(true);
    expect(safe!.body.some((b) => b.type === 'list' && b.items.some((i) => i.includes('sırtüstü')))).toBe(true);
  });

  it('acil durum makalesi 112 numarasını veriyor', () => {
    const doctor = BUNDLED_GUIDE.articles.find((a) => a.id === 'ne-zaman-doktora');
    expect(JSON.stringify(doctor)).toContain('112');
  });

  it('her yaş filtresinin bir etiketi var', () => {
    expect(tr.guide.ageFilters.all).toBeTruthy();
    for (const filter of AGE_FILTERS) expect(tr.guide.ageFilters[filter.id]).toBeTruthy();
  });

  it('yaş aralıklarını okunur yazar', () => {
    expect(tr.guide.ageRange(0, 4)).toBe('0–3 ay');
    expect(tr.guide.ageRange(0, 13)).toBe('0–12 ay');
    expect(tr.guide.ageRange(0, 37)).toBe('Tüm yaşlar');
    expect(tr.guide.ageRange(12, 37)).toBe('1–3 yaş');
    expect(tr.guide.ageRange(3, 25)).toBe('3 ay – 2 yaş');
  });
});
