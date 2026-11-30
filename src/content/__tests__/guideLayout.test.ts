import { layoutBlocks, splitParagraph } from '@/features/guide/layout';

import { BUNDLED_GUIDE } from '../guide';
import { ARTICLE_COVERS } from '../guide/covers';

describe('Rehber görsel düzeni', () => {
  it('her paketli makalenin kendi kapağı var', () => {
    for (const article of BUNDLED_GUIDE.articles) expect(ARTICLE_COVERS[article.id]).toBeDefined();
  });

  it('uzun paragrafı cümle sınırından böler, metni kaybetmez', () => {
    const text = 'Birinci cümle burada. '.repeat(12).trim();
    const parts = splitParagraph(text);
    expect(parts.length).toBeGreaterThan(1);
    expect(parts.join(' ')).toBe(text);
    for (const part of parts) expect(part.endsWith('.')).toBe(true);
  });

  it('kısa paragrafa dokunmaz', () => {
    expect(splitParagraph('Kısa metin.')).toEqual(['Kısa metin.']);
  });

  it('ilk paragraf giriş metni olur ve her makalede en az bir görsel şerit vardır', () => {
    for (const article of BUNDLED_GUIDE.articles) {
      const laid = layoutBlocks(article.body);
      const first = laid.find((x) => x.kind === 'block');
      if (article.body[0]?.type === 'paragraph') expect(first).toMatchObject({ lead: true });
      expect(laid.some((x) => x.kind === 'art')).toBe(true);
    }
  });
});
