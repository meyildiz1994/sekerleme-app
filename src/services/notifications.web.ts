/** Web önizlemesinde yerel bildirim yok; ekranlar bunu "desteklenmiyor" olarak gösterir. */
import type { NotificationService } from './notifications.types';

export const notificationService: NotificationService = {
  getPermission: async () => ({ permission: 'unsupported', canAskAgain: false }),
  requestPermission: async () => ({ permission: 'unsupported', canAskAgain: false }),
  getExactAlarms: async () => true,
  requestExactAlarms: async () => true,
  sync: async () => {},
  cancelAll: async () => {},
  openSystemSettings: async () => {},
  sendTest: async () => {},
};
