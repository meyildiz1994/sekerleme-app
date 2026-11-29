import { createContext, useCallback, useContext, useEffect, useMemo, useState, type PropsWithChildren } from 'react';
import { AppState } from 'react-native';

import {
  anyNotificationEnabled,
  assessNotificationHealth,
  buildNotifications,
  type NotificationHealth,
  type NotificationPrefs,
  type PermissionState,
} from '@/core';
import { settings } from '@/data/DatabaseProvider';
import { useDay } from '@/features/day/DayProvider';
import { notificationService } from '@/services/notifications';

type NotificationsContextValue = {
  prefs: NotificationPrefs;
  setPrefs: (prefs: NotificationPrefs) => void;
  health: NotificationHealth;
  /** Sağlık sorununa göre doğru adımı atar: izin iste, sistem ayarını aç ya da alarm izni iste */
  fix: () => Promise<void>;
  /** Şimdi ekranındaki uyarı bu oturumda kapatıldı mı */
  bannerDismissed: boolean;
  dismissBanner: () => void;
};

async function readDevice(): Promise<DeviceState> {
  try {
    const [{ permission }, exactAlarms] = await Promise.all([
      notificationService.getPermission(),
      notificationService.getExactAlarms(),
    ]);
    return { permission, exactAlarms, checked: true };
  } catch {
    // Okunamazsa uyarı göstermeyiz; bir sonraki açılışta tekrar denenir
    return { permission: 'undetermined', exactAlarms: true, checked: false };
  }
}

const NotificationsContext = createContext<NotificationsContextValue | null>(null);

type DeviceState = { permission: PermissionState; exactAlarms: boolean; checked: boolean };

/**
 * Günün durumundan hatırlatmaları hesaplar ve cihaza kurar.
 * Gün her değiştiğinde (kayıt, geri alma, saat düzeltme) bildirimler yeniden eşitlenir.
 */
export function NotificationsProvider({ children }: PropsWithChildren) {
  const { now, state } = useDay();
  const [prefs, setPrefsState] = useState<NotificationPrefs>(() => settings.getNotificationPrefs());
  const [device, setDevice] = useState<DeviceState>({ permission: 'undetermined', exactAlarms: true, checked: false });
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const refresh = useCallback(async () => setDevice(await readDevice()), []);

  // Kullanıcı sistem ayarlarından dönünce izin durumu değişmiş olabilir
  useEffect(() => {
    let alive = true;
    const check = () =>
      readDevice().then((d) => {
        if (alive) setDevice(d);
      });
    void check();
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') void check();
    });
    return () => {
      alive = false;
      sub.remove();
    };
  }, []);

  const health = device.checked
    ? assessNotificationHealth({ permission: device.permission, exactAlarms: device.exactAlarms, prefs })
    : 'ok';

  // Saat her ilerlediğinde liste yeniden hesaplanır ama içerik değişmedikçe cihaza dokunulmaz
  const wanted = useMemo(() => buildNotifications(state, now, prefs), [state, now, prefs]);
  const wantedKey = wanted.map((n) => `${n.id}@${n.fireAt.getTime()}`).join('|');
  const canSchedule = device.permission === 'granted';
  const enabled = anyNotificationEnabled(prefs);

  useEffect(() => {
    if (!canSchedule) return;
    const job = enabled ? notificationService.sync(wanted) : notificationService.cancelAll();
    job.catch(() => {
      // Bildirim kurulamazsa uygulama çalışmaya devam eder; sağlık kontrolü bir sonraki açılışta tekrar dener
    });
    // wanted yerine içeriğin özeti izleniyor: her 15 sn'lik saat güncellemesinde yeniden kurulmasın
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wantedKey, canSchedule, enabled]);

  const setPrefs = useCallback((next: NotificationPrefs) => {
    settings.setNotificationPrefs(next);
    setPrefsState(next);
  }, []);

  const fix = useCallback(async () => {
    if (health === 'needsPermission') await notificationService.requestPermission();
    else if (health === 'blocked') await notificationService.openSystemSettings();
    else if (health === 'mayBeLate') await notificationService.requestExactAlarms();
    await refresh();
  }, [health, refresh]);

  const value = useMemo(
    () => ({ prefs, setPrefs, health, fix, bannerDismissed, dismissBanner: () => setBannerDismissed(true) }),
    [prefs, setPrefs, health, fix, bannerDismissed],
  );

  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>;
}

export function useNotifications(): NotificationsContextValue {
  const ctx = useContext(NotificationsContext);
  if (!ctx) throw new Error('useNotifications, NotificationsProvider içinde kullanılmalı');
  return ctx;
}
