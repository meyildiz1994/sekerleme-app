/**
 * iOS ve Android için yerel bildirimler (expo-notifications).
 * Uzak (push) bildirim yok: sunucuya hiçbir veri gitmez, her şey cihazda kurulur.
 */
import * as Notifications from 'expo-notifications';
import { AndroidImportance, IosAuthorizationStatus } from 'expo-notifications';
import { Linking, Platform } from 'react-native';

import { isOwnNotificationId, planNotificationSync, type PlannedNotification, type ScheduledRef } from '@/core';
import { tr } from '@/i18n/tr';

import type { NotificationService, PermissionInfo } from './notifications.types';

const CHANNEL_ID = 'uyku-hatirlatmalari';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

let channelReady: Promise<unknown> | null = null;
function ensureChannel() {
  if (Platform.OS !== 'android') return Promise.resolve();
  channelReady ??= Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: tr.notifications.channelName,
    description: tr.notifications.channelDescription,
    importance: AndroidImportance.HIGH,
  });
  return channelReady;
}

function toInfo(status: Notifications.NotificationPermissionsStatus): PermissionInfo {
  const iosStatus = status.ios?.status;
  const granted =
    status.granted ||
    iosStatus === IosAuthorizationStatus.PROVISIONAL ||
    iosStatus === IosAuthorizationStatus.EPHEMERAL;
  if (granted) return { permission: 'granted', canAskAgain: status.canAskAgain };
  if (status.status === 'undetermined' && status.canAskAgain) return { permission: 'undetermined', canAskAgain: true };
  return { permission: 'denied', canAskAgain: status.canAskAgain };
}

function readFireAt(request: Notifications.NotificationRequest): Date | null {
  const raw = request.content.data?.fireAt;
  if (typeof raw !== 'string') return null;
  const date = new Date(raw);
  return Number.isNaN(date.getTime()) ? null : date;
}

export const notificationService: NotificationService = {
  async getPermission() {
    return toInfo(await Notifications.getPermissionsAsync());
  },

  async requestPermission() {
    await ensureChannel();
    return toInfo(
      await Notifications.requestPermissionsAsync({
        ios: { allowAlert: true, allowSound: true, allowBadge: false },
      }),
    );
  },

  async getExactAlarms() {
    if (Platform.OS !== 'android') return true;
    return (await Notifications.getExactAlarmPermissionsAsync()).granted;
  },

  async requestExactAlarms() {
    if (Platform.OS !== 'android') return true;
    return (await Notifications.requestExactAlarmPermissionsAsync()).granted;
  },

  async sync(wanted: PlannedNotification[]) {
    await ensureChannel();
    const existing = await Notifications.getAllScheduledNotificationsAsync();
    const scheduled: ScheduledRef[] = existing
      .filter((r) => isOwnNotificationId(r.identifier))
      .map((r) => ({ id: r.identifier, fireAt: readFireAt(r) }));
    const plan = planNotificationSync(wanted, scheduled);

    await Promise.all(plan.cancel.map((id) => Notifications.cancelScheduledNotificationAsync(id)));
    for (const n of plan.schedule) {
      const text = tr.notifications.content[n.kind](n.params);
      await Notifications.scheduleNotificationAsync({
        identifier: n.id,
        content: { title: text.title, body: text.body, data: { fireAt: n.fireAt.toISOString(), kind: n.kind } },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: n.fireAt, channelId: CHANNEL_ID },
      });
    }
  },

  async cancelAll() {
    const existing = await Notifications.getAllScheduledNotificationsAsync();
    await Promise.all(
      existing
        .filter((r) => isOwnNotificationId(r.identifier))
        .map((r) => Notifications.cancelScheduledNotificationAsync(r.identifier)),
    );
  },

  async sendTest(title: string, body: string) {
    await ensureChannel();
    await Notifications.scheduleNotificationAsync({
      content: { title, body, data: { kind: 'test' } },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 5, channelId: CHANNEL_ID },
    });
  },

  async openSystemSettings() {
    await Linking.openSettings();
  },
};
