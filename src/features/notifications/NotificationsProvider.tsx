import { createContext, useCallback, useContext, useEffect, useMemo, useState, type PropsWithChildren } from 'react';
import { AppState } from 'react-native';

import {
  anyNotificationEnabled,
  assessNotificationHealth,
  buildNotifications,
  type NotificationHealth,
  type NotificationPrefs,
  type PermissionState,
  type PlannedNotification,
  PREMIUM_NOTIFICATION_KINDS,
} from '@/core';
import { settings } from '@/data/DatabaseProvider';
import { useDay } from '@/features/day/DayProvider';
import { usePremium } from '@/features/monetization/PremiumProvider';
import { useProfile } from '@/features/profile/ProfileProvider';
import { tr } from '@/i18n/tr';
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
  /** Cihaza kurulu ilk bildirim; izin yoksa ya da hiç yoksa null */
  upcoming: PlannedNotification | null;
  /** İzin hiç sorulmadıysa sorar (hatırlatma açılınca, tanıtım bitince) */
  askIfNeeded: () => Promise<void>;
  sendTest: () => Promise<void>;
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

  const { has } = usePremium();
  const { baby } = useProfile();
  const smart = has('smartReminders');
  const babyName = baby?.name ?? '';

  // Premium yoksa akıllı hatırlatmalar kurulmaz (tercih saklı kalır, satın alınca kendiliğinden açılır)
  const effectivePrefs = useMemo(
    () =>
      smart
        ? prefs
        : {
            ...prefs,
            enabled: { ...prefs.enabled, ...Object.fromEntries(PREMIUM_NOTIFICATION_KINDS.map((k) => [k, false])) },
          },
    [prefs, smart],
  );

  // Saat her ilerlediğinde liste yeniden hesaplanır ama içerik değişmedikçe cihaza dokunulmaz
  const wanted = useMemo(
    () => buildNotifications(state, now, effectivePrefs).map((n) => ({ ...n, params: { ...n.params, babyName } })),
    [state, now, effectivePrefs, babyName],
  );
  // Ad değişince metin değişir: özete katılır ki bildirimler yeni adla yeniden kurulsun
  const wantedKey = `${babyName}#` + wanted.map((n) => `${n.id}@${n.fireAt.getTime()}`).join('|');
  const canSchedule = device.permission === 'granted';
  const enabled = anyNotificationEnabled(effectivePrefs);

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

  const askIfNeeded = useCallback(async () => {
    const d = await readDevice();
    if (d.permission === 'undetermined') await notificationService.requestPermission().catch(() => undefined);
    await refresh();
  }, [refresh]);

  const sendTest = useCallback(async () => {
    await askIfNeeded();
    await notificationService.sendTest(tr.notifications.health.testTitle, tr.notifications.health.testBody);
  }, [askIfNeeded]);

  const upcoming = useMemo(
    () =>
      canSchedule && enabled ? ([...wanted].sort((a, b) => a.fireAt.getTime() - b.fireAt.getTime())[0] ?? null) : null,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [wantedKey, canSchedule, enabled],
  );

  const value = useMemo(
    () => ({
      prefs,
      setPrefs,
      health,
      fix,
      bannerDismissed,
      dismissBanner: () => setBannerDismissed(true),
      upcoming,
      askIfNeeded,
      sendTest,
    }),
    [prefs, setPrefs, health, fix, bannerDismissed, upcoming, askIfNeeded, sendTest],
  );

  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>;
}

export function useNotifications(): NotificationsContextValue {
  const ctx = useContext(NotificationsContext);
  if (!ctx) throw new Error('useNotifications, NotificationsProvider içinde kullanılmalı');
  return ctx;
}
