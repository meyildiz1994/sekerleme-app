import type { ArticleBlock } from '@/core';

/** Uzun paragrafı cümle sınırından en fazla iki cümlelik parçalara böler. */
export function splitParagraph(text: string, maxChars = 170): string[] {
  if (text.length <= maxChars) return [text];
  const sentences = text.match(/[^.!?]+[.!?]+(\s+|$)|[^.!?]+$/g)?.map((t) => t.trim()) ?? [text];
  const parts: string[] = [];
  let current = '';
  for (const sentence of sentences) {
    if (current && (current + ' ' + sentence).length > maxChars) {
      parts.push(current);
      current = sentence;
    } else {
      current = current ? `${current} ${sentence}` : sentence;
    }
  }
  if (current) parts.push(current);
  return parts;
}

type LaidOut = { kind: 'block'; block: ArticleBlock; lead?: boolean } | { kind: 'art'; index: number };

/**
 * Okumayı kolaylaştıran düzen: ilk paragraf giriş metni olur, uzun paragraflar bölünür ve
 * her iki ara başlıkta bir (ilki hariç) başlıktan önce görsel şerit girer.
 */
export function layoutBlocks(body: ArticleBlock[]): LaidOut[] {
  const out: LaidOut[] = [];
  let headings = 0;
  let arts = 0;
  body.forEach((block, i) => {
    if (block.type === 'heading') {
      headings += 1;
      if (headings % 2 === 0) out.push({ kind: 'art', index: arts++ });
    }
    if (block.type === 'paragraph') {
      splitParagraph(block.text).forEach((text, j) =>
        out.push({ kind: 'block', block: { type: 'paragraph', text }, lead: i === 0 && j === 0 }),
      );
      return;
    }
    out.push({ kind: 'block', block });
  });
  if (arts === 0 && body.length >= 4) out.splice(Math.ceil(out.length / 2), 0, { kind: 'art', index: 0 });
  return out;
}
