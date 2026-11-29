/** Test günü: 30 Kasım 2026, yerel saat (Europe/Istanbul) */
export function at(hhmm: string, dayOffset = 0): Date {
  const [h, m] = hhmm.split(':').map(Number);
  return new Date(2026, 10, 30 + dayOffset, h, m, 0, 0);
}

export function hhmm(date: Date): string {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}
