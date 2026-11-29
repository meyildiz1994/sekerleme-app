import { parseGuidePack, type GuidePack } from '@/core';

const TIMEOUT_MS = 10_000;

/**
 * Rehber paketini indirir ve doğrular. Ağ yoksa, sunucu hata verirse ya da içerik geçersizse null.
 * Kişisel veri gönderilmez: sadece sabit bir dosya istenir.
 */
export async function fetchGuidePack(url: string): Promise<GuidePack | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(url, { signal: controller.signal, headers: { Accept: 'application/json' } });
    if (!response.ok) return null;
    return parseGuidePack(await response.json());
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
