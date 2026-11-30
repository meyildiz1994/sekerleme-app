/**
 * Bildirimlerin cihazdaki hâli ile çekirdeğin istediği hâli karşılaştırır.
 * Saf TypeScript: hangi bildirimin iptal edilip hangisinin kurulacağına burada karar verilir,
 * servis katmanı sadece uygular.
 */
import type { NotificationKind, NotificationPrefs, PlannedNotification } from '../schedule/schedule';

/** Cihazda zaten kurulu bir bildirim (sadece bizim kurduklarımız) */
export type ScheduledRef = { id: string; fireAt: Date | null };

export type SyncPlan = { cancel: string[]; schedule: PlannedNotification[] };

/** Aynı kimlikte saat bu kadar kaydıysa yeniden kurulur */
const RESCHEDULE_TOLERANCE_MS = 30_000;

const KINDS: readonly NotificationKind[] = [
  'putDownSoon',
  'wakeUpDue',
  'bedtimeSoon',
  'shortNapRetry',
  'forgotLog',
  'feedBeforeSleep',
  'activityBeforeSleep',
];

/** Uygulamanın kurduğu bildirim kimliği mi? (Başka kaynaklı bildirimlere dokunmayız.) */
export function isOwnNotificationId(id: string): boolean {
  return KINDS.some((kind) => id.startsWith(`${kind}:`));
}

export function planNotificationSync(wanted: PlannedNotification[], scheduled: ScheduledRef[]): SyncPlan {
  const own = scheduled.filter((s) => isOwnNotificationId(s.id));
  const wantedById = new Map(wanted.map((w) => [w.id, w]));
  const keep = new Set<string>();
  const cancel: string[] = [];

  for (const s of own) {
    const w = wantedById.get(s.id);
    const sameTime = w && s.fireAt && Math.abs(s.fireAt.getTime() - w.fireAt.getTime()) <= RESCHEDULE_TOLERANCE_MS;
    if (w && sameTime) keep.add(s.id);
    else cancel.push(s.id);
  }

  return { cancel, schedule: wanted.filter((w) => !keep.has(w.id)) };
}

// ---------------------------------------------------------------------------
// Bildirim sağlığı: hatırlatmalar gerçekten gelecek mi?
// ---------------------------------------------------------------------------

export type PermissionState = 'granted' | 'denied' | 'undetermined' | 'unsupported';

export type HealthInput = {
  permission: PermissionState;
  /** Android 12+: tam saatinde alarm izni. iOS ve eski Android'de her zaman true. */
  exactAlarms: boolean;
  prefs: NotificationPrefs;
};

export type NotificationHealth =
  /** Her şey yolunda */
  | 'ok'
  /** Kullanıcı tüm hatırlatmaları kapattı: bu bir tercih, uyarı gösterilmez */
  | 'off'
  /** Henüz izin istenmedi */
  | 'needsPermission'
  /** İzin reddedildi; sadece sistem ayarlarından açılabilir */
  | 'blocked'
  /** Bildirim gelir ama birkaç dakika gecikebilir (Android pil tasarrufu) */
  | 'mayBeLate'
  /** Bu platformda yerel bildirim yok (web önizlemesi) */
  | 'unsupported';

export function anyNotificationEnabled(prefs: NotificationPrefs): boolean {
  return KINDS.some((kind) => prefs.enabled[kind]);
}

export function assessNotificationHealth({ permission, exactAlarms, prefs }: HealthInput): NotificationHealth {
  if (permission === 'unsupported') return 'unsupported';
  if (!anyNotificationEnabled(prefs)) return 'off';
  if (permission === 'undetermined') return 'needsPermission';
  if (permission === 'denied') return 'blocked';
  if (!exactAlarms) return 'mayBeLate';
  return 'ok';
}

/** Şimdi ekranında uyarı şeridi gösterilmeli mi? */
export function healthNeedsAttention(health: NotificationHealth): boolean {
  return health === 'needsPermission' || health === 'blocked' || health === 'mayBeLate';
}
