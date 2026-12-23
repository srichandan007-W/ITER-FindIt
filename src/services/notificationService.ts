import { INITIAL_NOTIFICATIONS } from '../data/mockData';
import { AppNotification, NotificationType } from '../types';
import { readStorage, writeStorage } from './storage';

const NOTIF_KEY = 'notifications';

function loadNotifications(): AppNotification[] {
  const stored = readStorage<AppNotification[] | null>(NOTIF_KEY, null);
  if (!stored || stored.length === 0) {
    writeStorage(NOTIF_KEY, INITIAL_NOTIFICATIONS);
    return INITIAL_NOTIFICATIONS;
  }
  return stored;
}

export const notificationService = {
  getNotifications(): AppNotification[] {
    return loadNotifications();
  },

  pushNotification(params: {
    userId: string;
    type: NotificationType;
    title: string;
    message: string;
    linkTo: string;
  }): AppNotification {
    const list = loadNotifications();
    const nextItem: AppNotification = {
      id: `notif-${Date.now().toString(36)}`,
      ...params,
      read: false,
      createdAt: new Date().toISOString(),
    };
    writeStorage(NOTIF_KEY, [nextItem, ...list]);
    return nextItem;
  },

  markAsRead(id: string): AppNotification[] {
    const list = loadNotifications();
    const next = list.map((n) => (n.id === id ? { ...n, read: true } : n));
    writeStorage(NOTIF_KEY, next);
    return next;
  },

  markAllAsRead(userId: string): AppNotification[] {
    const list = loadNotifications();
    const next = list.map((n) =>
      n.userId === userId || n.userId === 'all' ? { ...n, read: true } : n
    );
    writeStorage(NOTIF_KEY, next);
    return next;
  },
};
