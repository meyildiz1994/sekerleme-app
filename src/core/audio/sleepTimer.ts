/**
 * Kapanma zamanlayıcısı: süre dolmadan önceki son dakikada ses yavaşça kısılır,
 * böylece bebek ani bir sessizlikle uyanmaz.
 */

export const FADE_OUT_MS = 60_000;

/** Zamanlayıcıya göre o anki ses seviyesi (0-1). Zamanlayıcı yoksa taban seviye. */
export function timerVolume(now: number, endsAt: number | null, base = 1): number {
  if (endsAt === null) return base;
  const remaining = endsAt - now;
  if (remaining <= 0) return 0;
  if (remaining >= FADE_OUT_MS) return base;
  // Kulak sesi logaritmik duyar: karesel eğri doğrusal kısmadan daha yumuşak hissettirir
  const ratio = remaining / FADE_OUT_MS;
  return base * ratio * ratio;
}

export function timerFinished(now: number, endsAt: number | null): boolean {
  return endsAt !== null && now >= endsAt;
}

/** "23:41" biçiminde kalan süre */
export function formatRemaining(now: number, endsAt: number): string {
  const seconds = Math.max(0, Math.ceil((endsAt - now) / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}
