import type { PermissionState, PlannedNotification } from '@/core';

export type PermissionInfo = { permission: PermissionState; canAskAgain: boolean };

/** Yerel bildirimlerin platforma bağlı kısmı. Karar mantığı core'da, burası sadece uygular. */
export type NotificationService = {
  getPermission(): Promise<PermissionInfo>;
  requestPermission(): Promise<PermissionInfo>;
  /** Android 12+: tam saatinde alarm izni. Diğer platformlarda true. */
  getExactAlarms(): Promise<boolean>;
  /** Sistem ayarını açar, kullanıcı dönünce sonucu verir */
  requestExactAlarms(): Promise<boolean>;
  /** Cihazdaki bildirimleri istenen listeye eşitler */
  sync(wanted: PlannedNotification[]): Promise<void>;
  /** Uygulamanın kurduğu tüm bildirimleri kaldırır (tüm verilerimi sil, bildirimler kapalı) */
  cancelAll(): Promise<void>;
  openSystemSettings(): Promise<void>;
  /** Birkaç saniye sonra gelen deneme bildirimi */
  sendTest(title: string, body: string): Promise<void>;
};
