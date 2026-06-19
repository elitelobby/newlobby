"use client";
import { createContext, useContext, useState, useEffect, useCallback, useRef, ReactNode } from "react";
import { useUser } from "@clerk/nextjs";

export type NotificationType =
  | "deposit_approved"
  | "deposit_rejected"
  | "tournament_starting"
  | "room_id_released"
  | "prize_credited"
  | "announcement"
  | "withdrawal_processed";

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  dismissed: boolean;
  created_at: string;
  meta?: Record<string, unknown>;
}

interface NotificationsContextValue {
  notifications: AppNotification[];
  unreadCount: number;
  addNotification: (n: Omit<AppNotification, "id" | "read" | "dismissed" | "created_at">) => string;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  dismiss: (id: string) => void;
  clearAll: () => void;
}

const NotificationsContext = createContext<NotificationsContextValue | null>(null);

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const { user } = useUser();
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const toastQueueRef = useRef<AppNotification[]>([]);

  const fetchNotifications = useCallback(async () => {
    if (!user) return;
    try {
      const res = await fetch(`/api/notifications?userId=${user.id}`);
      if (res.ok) {
        const data = await res.json();
        setNotifications(data);
      }
    } catch (err) {
      console.error("Error fetching notifications:", err);
    }
  }, [user]);

  const pollNotifications = useCallback(async () => {
    if (!user) return;
    try {
      const res = await fetch(`/api/notifications/poll?userId=${user.id}`);
      if (res.ok) {
        const { notifications: newNotifs } = await res.json();
        if (Array.isArray(newNotifs) && newNotifs.length > 0) {
          const formatted = newNotifs.map((n: any) => ({
            id: n.id || `notif-poll-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            type: n.type,
            title: n.title,
            message: n.message,
            read: false,
            dismissed: false,
            created_at: n.created_at || new Date().toISOString(),
            meta: n.meta,
          }));
          setNotifications((prev) => {
            const existingIds = new Set(prev.map((x) => x.id));
            const filteredNew = formatted.filter((x) => !existingIds.has(x.id));
            if (filteredNew.length === 0) return prev;
            return [...filteredNew, ...prev];
          });
        }
      }
    } catch (err) {
      console.error("Error polling notifications:", err);
    }
  }, [user]);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(pollNotifications, 10000);
    return () => clearInterval(interval);
  }, [fetchNotifications, pollNotifications]);

  const addNotification = useCallback(
    (n: Omit<AppNotification, "id" | "read" | "dismissed" | "created_at">): string => {
      if (!user) return "";
      const id = `notif-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const full: AppNotification = {
        ...n,
        id,
        read: false,
        dismissed: false,
        created_at: new Date().toISOString(),
      };
      
      setNotifications((prev) => [full, ...prev]);
      toastQueueRef.current.push(full);

      fetch("/api/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          type: n.type,
          title: n.title,
          message: n.message,
          meta: n.meta,
        }),
      }).catch((err) => console.error("Error saving notification:", err));

      return id;
    },
    [user]
  );

  const markAsRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
    fetch("/api/notifications", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action: "read" }),
    }).catch((err) => console.error("Error marking read:", err));
  }, []);

  const markAllAsRead = useCallback(() => {
    if (!user) return;
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    fetch("/api/notifications", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: user.id, action: "read_all" }),
    }).catch((err) => console.error("Error marking all read:", err));
  }, [user]);

  const dismiss = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.filter((n) => n.id !== id)
    );
    fetch("/api/notifications", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action: "dismiss" }),
    }).catch((err) => console.error("Error dismissing notification:", err));
  }, []);

  const clearAll = useCallback(() => {
    if (!user) return;
    setNotifications([]);
    fetch("/api/notifications", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: user.id, action: "dismiss_all" }),
    }).catch((err) => console.error("Error clearing all notifications:", err));
  }, [user]);

  const unreadCount = notifications.filter((n) => !n.read && !n.dismissed).length;

  return (
    <NotificationsContext.Provider
      value={{ notifications, unreadCount, addNotification, markAsRead, markAllAsRead, dismiss, clearAll }}
    >
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationsContext);
  if (!ctx) throw new Error("useNotifications must be used inside NotificationsProvider");
  return ctx;
}
