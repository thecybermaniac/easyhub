import { create } from "zustand";

const BASE_URL = process.env.EXPO_PUBLIC_API_URL;

export interface AppNotification {
  id: number;
  title: string;
  body: string;
  type: "transaction" | "task" | "promo" | "security" | "system" | "general";
  data: Record<string, any> | null;
  is_read: boolean;
  read_at: string | null;
  created_at: string;
}

interface Meta {
  current_page: number;
  last_page: number;
}

interface NotificationsState {
  notifications: AppNotification[];
  unreadCount: number;
  meta: Meta;
  hasLoaded: boolean;

  // Actions
  fetchNotifications: (
    token: string,
    page?: number,
    append?: boolean,
  ) => Promise<void>;
  markAsRead: (token: string, id: number) => void;
  markAllAsRead: (token: string) => void;
  incrementUnread: () => void;
  reset: () => void;
}

export const useNotificationsStore = create<NotificationsState>((set, get) => ({
  notifications: [],
  unreadCount: 0,
  meta: { current_page: 1, last_page: 1 },
  hasLoaded: false,

  // ── Fetch from backend, populate store ────────────────────────────────────
  fetchNotifications: async (token, page = 1, append = false) => {
    if (!token) return;

    try {
      const res = await fetch(`${BASE_URL}/notifications?page=${page}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) return;

      const data = await res.json();

      set((state) => ({
        notifications: append
          ? [...state.notifications, ...data.notifications]
          : data.notifications,
        unreadCount: data.unread_count,
        meta: data.meta,
        hasLoaded: true,
      }));
    } catch (error) {
      console.log("[NotificationsStore] Fetch error:", error);
    }
  },

  // ── Optimistically mark one as read (instant UI), fire request in background ─
  markAsRead: (token, id) => {
    const { notifications } = get();
    const target = notifications.find((n) => n.id === id);
    if (!target || target.is_read) return;

    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === id ? { ...n, is_read: true } : n,
      ),
      unreadCount: Math.max(0, state.unreadCount - 1),
    }));

    fetch(`${BASE_URL}/notifications/${id}/read`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
    }).catch((error) =>
      console.log("[NotificationsStore] Mark read error:", error),
    );
  },

  // ── Optimistically mark all as read ───────────────────────────────────────
  markAllAsRead: (token) => {
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, is_read: true })),
      unreadCount: 0,
    }));

    fetch(`${BASE_URL}/notifications/read-all`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
    }).catch((error) =>
      console.log("[NotificationsStore] Mark all read error:", error),
    );
  },

  // ── Called from the push-received listener when a notification arrives
  //    while the app is in the foreground. Bumps the badge instantly without
  //    needing a network round-trip. ─────────────────────────────────────────
  incrementUnread: () => {
    set((state) => ({ unreadCount: state.unreadCount + 1 }));
  },

  // ── Called on sign-out to wipe stale data for the next user ───────────────
  reset: () => {
    set({
      notifications: [],
      unreadCount: 0,
      meta: { current_page: 1, last_page: 1 },
      hasLoaded: false,
    });
  },
}));
