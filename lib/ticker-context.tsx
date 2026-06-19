"use client";
import { createContext, useContext, useState, useEffect, useCallback } from "react";

export type TickerType = "info" | "warning" | "success" | "live";

export interface TickerAnnouncement {
  id: string;
  text: string;
  type: TickerType;
  sentAt: string;
}

interface TickerContextValue {
  announcements: TickerAnnouncement[];
  pushAnnouncement: (text: string, type: TickerType) => void;
  removeAnnouncement: (id: string) => void;
  refreshTicker: () => Promise<void>;
}

const TickerContext = createContext<TickerContextValue | null>(null);

export function TickerProvider({ children }: { children: React.ReactNode }) {
  const [announcements, setAnnouncements] = useState<TickerAnnouncement[]>([]);

  const refreshTicker = useCallback(async () => {
    try {
      const res = await fetch("/api/ticker");
      if (res.ok) {
        const data = await res.json();
        setAnnouncements(data);
      }
    } catch (err) {
      console.error("Error fetching ticker announcements:", err);
    }
  }, []);

  useEffect(() => {
    refreshTicker();
    const interval = setInterval(refreshTicker, 15000);
    return () => clearInterval(interval);
  }, [refreshTicker]);

  const pushAnnouncement = useCallback((text: string, type: TickerType) => {
    const item: TickerAnnouncement = {
      id: `tick-temp-${Date.now()}`,
      text: text.trim(),
      type,
      sentAt: new Date().toISOString(),
    };
    setAnnouncements((prev) => [item, ...prev].slice(0, 20));

    fetch("/api/ticker", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, type }),
    })
      .then((res) => {
        if (res.ok) refreshTicker();
      })
      .catch((err) => console.error("Error pushing ticker:", err));
  }, [refreshTicker]);

  const removeAnnouncement = useCallback((id: string) => {
    setAnnouncements((prev) => prev.filter((a) => a.id !== id));

    fetch(`/api/ticker?id=${id}`, {
      method: "DELETE",
    })
      .then((res) => {
        if (res.ok) refreshTicker();
      })
      .catch((err) => console.error("Error removing ticker:", err));
  }, [refreshTicker]);

  return (
    <TickerContext.Provider value={{ announcements, pushAnnouncement, removeAnnouncement, refreshTicker }}>
      {children}
    </TickerContext.Provider>
  );
}

export function useTicker() {
  const ctx = useContext(TickerContext);
  if (!ctx) throw new Error("useTicker must be used inside TickerProvider");
  return ctx;
}
