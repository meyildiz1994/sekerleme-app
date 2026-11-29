import { parseGuidePack, type GuidePack } from '@/core';

import bundled from './rehber.json';

/**
 * Sunucudaki güncel Rehber paketi. Uygulama günde en fazla bir kez bakar; daha yeni ve geçerli
 * bir sürüm bulursa onu saklar. Dosya yoksa ya da bozuksa paketle gelen içerik kullanılır.
 */
export const GUIDE_PACK_URL = 'https://meyildiz.net/apps/sekerleme/rehber.json';

const parsed = parseGuidePack(bundled);
if (!parsed) throw new Error('Paketle gelen Rehber içeriği geçersiz: src/content/guide/rehber.json');

/** Uygulamayla birlikte gelen içerik */
export const BUNDLED_GUIDE: GuidePack = parsed;
