/**
 * Rehber içerik paketi: makaleler ve sık sorulan sorular.
 *
 * Paket uygulamayla birlikte gelir; sunucudan daha yeni bir sürüm indirilirse o kullanılır.
 * Böylece metinler uygulama güncellemesi olmadan değişebilir. İndirilen paket burada
 * doğrulanır; bozuk veya eksik paket hiçbir zaman ekrana gelmez.
 */
import { z } from 'zod';

/** Uygulamanın anlayabildiği en yüksek paket biçimi. Daha yeni biçimdeki paket yok sayılır. */
export const GUIDE_FORMAT = 1;

const text = z.string().trim().min(1);

const blockSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('paragraph'), text }),
  z.object({ type: z.literal('heading'), text }),
  z.object({ type: z.literal('list'), items: z.array(text).min(1) }),
  /** Vurgulu kutu: güvenlik notu veya ipucu */
  z.object({ type: z.literal('callout'), tone: z.enum(['tip', 'safety']), text }),
]);

const sourceSchema = z.object({
  title: text,
  url: z.string().url().startsWith('https://'),
});

const ageRangeSchema = z
  .object({
    /** dahil (ay) */
    from: z.number().int().min(0),
    /** hariç (ay) */
    to: z.number().int().positive(),
  })
  .refine((r) => r.from < r.to, 'from, to değerinden küçük olmalı');

const articleSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  title: text,
  summary: text,
  ageMonths: ageRangeSchema,
  readMinutes: z.number().int().positive(),
  body: z.array(blockSchema).min(1),
  sources: z.array(sourceSchema).min(1),
});

const faqSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  question: text,
  answer: z.array(text).min(1),
  /** Aramaya yardım eden ek sözcükler (ekranda görünmez) */
  keywords: z.array(text).default([]),
});

export const guidePackSchema = z
  .object({
    format: z.number().int().positive(),
    /** Yükseldikçe yeni sayılır */
    version: z.number().int().positive(),
    /** "YYYY-MM-DD" */
    updatedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    /** Uzman onayı gelene kadar true */
    sample: z.boolean(),
    articles: z.array(articleSchema).min(1),
    faq: z.array(faqSchema).min(1),
  })
  .superRefine((pack, ctx) => {
    for (const [name, list] of [
      ['articles', pack.articles],
      ['faq', pack.faq],
    ] as const) {
      const ids = new Set<string>();
      for (const item of list) {
        if (ids.has(item.id)) ctx.addIssue({ code: 'custom', message: `${name} içinde tekrar eden kimlik: ${item.id}` });
        ids.add(item.id);
      }
    }
  });

export type GuidePack = z.infer<typeof guidePackSchema>;
export type Article = GuidePack['articles'][number];
export type ArticleBlock = Article['body'][number];
export type Faq = GuidePack['faq'][number];

/** Paketi doğrular; geçersizse ya da bu uygulamanın bilmediği bir biçimdeyse null. */
export function parseGuidePack(input: unknown): GuidePack | null {
  const parsed = guidePackSchema.safeParse(input);
  if (!parsed.success) return null;
  if (parsed.data.format > GUIDE_FORMAT) return null;
  return parsed.data;
}

/** Elimizdeki paketlerden en yenisi (sürümü eşitse ilk verilen kalır). */
export function newestPack(...packs: (GuidePack | null | undefined)[]): GuidePack | null {
  let best: GuidePack | null = null;
  for (const pack of packs) {
    if (pack && (!best || pack.version > best.version)) best = pack;
  }
  return best;
}

/** Rehberdeki yaş filtresi */
export type AgeFilter = { id: string; from: number; to: number };

export const AGE_FILTERS: AgeFilter[] = [
  { id: '0-3', from: 0, to: 4 },
  { id: '4-6', from: 4, to: 7 },
  { id: '7-12', from: 7, to: 13 },
  { id: '13-36', from: 13, to: 37 },
];

/** Bebeğin yaşına uyan filtre (36 ayı geçtiyse son filtre) */
export function ageFilterFor(ageMonths: number): AgeFilter {
  return AGE_FILTERS.find((f) => ageMonths >= f.from && ageMonths < f.to) ?? AGE_FILTERS[AGE_FILTERS.length - 1];
}

function overlaps(article: Article, filter: AgeFilter): boolean {
  return article.ageMonths.from < filter.to && filter.from < article.ageMonths.to;
}

/**
 * Filtreye uyan makaleler. Daha dar yaş aralığına sahip (o yaşa özel) makaleler önce,
 * eşitlikte paketteki sıra korunur. filter null ise tüm makaleler paket sırasıyla.
 */
export function articlesFor(pack: GuidePack, filter: AgeFilter | null): Article[] {
  if (!filter) return pack.articles;
  return pack.articles
    .map((article, index) => ({ article, index }))
    .filter(({ article }) => overlaps(article, filter))
    .sort((a, b) => {
      const spanA = a.article.ageMonths.to - a.article.ageMonths.from;
      const spanB = b.article.ageMonths.to - b.article.ageMonths.from;
      return spanA - spanB || a.index - b.index;
    })
    .map(({ article }) => article);
}

/** Türkçe büyük/küçük harf ve şapka farklarını yok sayan arama biçimi */
export function normalizeForSearch(value: string): string {
  return value
    .toLocaleLowerCase('tr-TR')
    .replace(/[âà]/g, 'a')
    .replace(/[îì]/g, 'i')
    .replace(/[ûù]/g, 'u')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Soruları arar: aranan her sözcük soruda, cevapta veya anahtar sözcüklerde geçmeli.
 * Soruda geçenler önce gelir.
 */
export function searchFaq(faq: Faq[], query: string): Faq[] {
  const words = normalizeForSearch(query).split(' ').filter(Boolean);
  if (words.length === 0) return faq;
  return faq
    .map((item, index) => {
      const question = normalizeForSearch(item.question);
      const rest = normalizeForSearch([...item.answer, ...item.keywords].join(' '));
      const all = `${question} ${rest}`;
      if (!words.every((w) => all.includes(w))) return null;
      const inQuestion = words.filter((w) => question.includes(w)).length;
      return { item, index, inQuestion };
    })
    .filter((x): x is { item: Faq; index: number; inQuestion: number } => x !== null)
    .sort((a, b) => b.inQuestion - a.inQuestion || a.index - b.index)
    .map((x) => x.item);
}

/** Uzaktan paket en fazla bu sıklıkla kontrol edilir */
export const GUIDE_REFRESH_INTERVAL_MS = 24 * 60 * 60 * 1000;

export function shouldRefreshGuide(lastCheckedAt: number | null, now: number): boolean {
  return lastCheckedAt === null || now - lastCheckedAt >= GUIDE_REFRESH_INTERVAL_MS || now < lastCheckedAt;
}
