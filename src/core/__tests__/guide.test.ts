import {
  AGE_FILTERS,
  ageFilterFor,
  articlesFor,
  GUIDE_FORMAT,
  GUIDE_REFRESH_INTERVAL_MS,
  newestPack,
  normalizeForSearch,
  parseGuidePack,
  searchFaq,
  shouldRefreshGuide,
  type GuidePack,
} from '..';

function article(id: string, from: number, to: number) {
  return {
    id,
    title: id,
    summary: 'özet',
    ageMonths: { from, to },
    readMinutes: 2,
    body: [{ type: 'paragraph', text: 'metin' }],
    sources: [{ title: 'Kaynak', url: 'https://example.org/a' }],
  };
}

function pack(overrides: Partial<Record<keyof GuidePack, unknown>> = {}): unknown {
  return {
    format: 1,
    version: 1,
    updatedAt: '2026-11-30',
    sample: true,
    articles: [article('genel', 0, 37), article('yenidogan', 0, 4), article('ilk-yil', 0, 13), article('cocuk', 12, 37)],
    faq: [
      { id: 'kundak', question: 'Kundak güvenli mi?', answer: ['Sırtüstü yatır.'], keywords: ['sarma'] },
      { id: 'emzik', question: 'Emzik vermeli miyim?', answer: ['Kundak değil, emzik.'] },
      { id: 'isik', question: 'Gece lambası?', answer: ['Loş ışık.'], keywords: ['IŞIK'] },
    ],
    ...overrides,
  };
}

describe('paket doğrulama', () => {
  it('geçerli paketi okur, eksik anahtar sözcükleri boş liste yapar', () => {
    const parsed = parseGuidePack(pack());
    expect(parsed?.articles).toHaveLength(4);
    expect(parsed?.faq[1].keywords).toEqual([]);
  });

  it('bozuk, güvensiz bağlantılı ya da tekrar eden kimlikli paketi reddeder', () => {
    expect(parseGuidePack(null)).toBeNull();
    expect(parseGuidePack({ ...(pack() as object), articles: [] })).toBeNull();
    const insecure = article('x', 0, 4);
    insecure.sources = [{ title: 'K', url: 'http://example.org' }];
    expect(parseGuidePack(pack({ articles: [insecure] }))).toBeNull();
    expect(parseGuidePack(pack({ articles: [article('a', 0, 4), article('a', 4, 7)] }))).toBeNull();
    expect(parseGuidePack(pack({ articles: [article('ters', 6, 6)] }))).toBeNull();
    expect(parseGuidePack(pack({ articles: [{ ...article('b', 0, 4), body: [{ type: 'video', text: 'x' }] }] }))).toBeNull();
  });

  it('bu uygulamanın bilmediği yeni biçimi yok sayar', () => {
    expect(parseGuidePack(pack({ format: GUIDE_FORMAT + 1 }))).toBeNull();
  });

  it('en yeni sürümü seçer, eşitlikte ilk verileni korur', () => {
    const v1 = parseGuidePack(pack())!;
    const v2 = parseGuidePack(pack({ version: 2 }))!;
    const v1b = parseGuidePack(pack({ updatedAt: '2026-12-01' }))!;
    expect(newestPack(v1, null, v2)).toBe(v2);
    expect(newestPack(v1, v1b)).toBe(v1);
    expect(newestPack(null, undefined)).toBeNull();
  });
});

describe('yaş filtresi', () => {
  it('bebeğin yaşına uyan aralığı bulur', () => {
    expect(ageFilterFor(0).id).toBe('0-3');
    expect(ageFilterFor(3).id).toBe('0-3');
    expect(ageFilterFor(4).id).toBe('4-6');
    expect(ageFilterFor(12).id).toBe('7-12');
    expect(ageFilterFor(13).id).toBe('13-36');
    expect(ageFilterFor(48).id).toBe('13-36');
  });

  it('aralıkta kalan makaleleri, o yaşa özel olanlar önce gelecek şekilde sıralar', () => {
    const p = parseGuidePack(pack())!;
    const ids = (id: string | null) =>
      articlesFor(p, AGE_FILTERS.find((f) => f.id === id) ?? null).map((a) => a.id);
    expect(ids('0-3')).toEqual(['yenidogan', 'ilk-yil', 'genel']);
    expect(ids('4-6')).toEqual(['ilk-yil', 'genel']);
    expect(ids('7-12')).toEqual(['ilk-yil', 'cocuk', 'genel']);
    expect(ids('13-36')).toEqual(['cocuk', 'genel']);
    expect(ids(null)).toEqual(['genel', 'yenidogan', 'ilk-yil', 'cocuk']);
  });
});

describe('soru arama', () => {
  const faq = parseGuidePack(pack())!.faq;

  it('Türkçe büyük/küçük harfe duyarsız arar', () => {
    expect(normalizeForSearch('  IŞIK  İyi ')).toBe('ışık iyi');
    expect(searchFaq(faq, 'ışık').map((f) => f.id)).toEqual(['isik']);
    expect(searchFaq(faq, 'GECE').map((f) => f.id)).toEqual(['isik']);
  });

  it('soruda geçenleri cevapta geçenlerden önce verir, anahtar sözcükleri de tarar', () => {
    expect(searchFaq(faq, 'kundak').map((f) => f.id)).toEqual(['kundak', 'emzik']);
    expect(searchFaq(faq, 'sarma').map((f) => f.id)).toEqual(['kundak']);
  });

  it('her sözcük geçmeli; boş aramada hepsi', () => {
    expect(searchFaq(faq, 'kundak lamba')).toEqual([]);
    expect(searchFaq(faq, '   ')).toHaveLength(3);
  });
});

describe('güncelleme sıklığı', () => {
  it('hiç bakılmadıysa, bir gün geçtiyse ya da saat geri alındıysa yeniden bakar', () => {
    const now = 1_000_000_000_000;
    expect(shouldRefreshGuide(null, now)).toBe(true);
    expect(shouldRefreshGuide(now - 1000, now)).toBe(false);
    expect(shouldRefreshGuide(now - GUIDE_REFRESH_INTERVAL_MS, now)).toBe(true);
    expect(shouldRefreshGuide(now + 60_000, now)).toBe(true);
  });
});
