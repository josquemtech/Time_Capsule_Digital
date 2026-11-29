"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { seedCapsules } from "@/lib/seed";
import { deleteBlob } from "@/lib/storage";
import {
  loadCapsuleState,
  readNostalgia,
  readThemeMode,
  saveCapsules,
  writeNostalgia,
  writeThemeMode,
} from "@/lib/storage";
import type { Capsule, Notice, ThemeMode } from "@/lib/types";
import { isOpen } from "@/lib/time";
import { newId } from "@/lib/id";

interface CapsuleContextValue {
  ready: boolean;
  storageError: string | null;
  capsules: Capsule[];
  addCapsule: (capsule: Capsule) => void;
  removeCapsule: (id: string) => Promise<void>;
  notices: Notice[];
  unread: number;
  markAllRead: () => void;
  dismissNotice: (id: string) => void;
  liveMessage: string;
  notificationPermission: NotificationPermission | "unsupported";
  requestNotifications: () => Promise<NotificationPermission | "unsupported">;
  themeMode: ThemeMode;
  cycleTheme: () => void;
  nostalgia: boolean;
  setNostalgia: (on: boolean) => void;
}

const CapsuleContext = createContext<CapsuleContextValue | null>(null);

function resolveTheme(mode: ThemeMode) {
  if (mode === "auto") {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  return mode;
}

export function Providers({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [capsules, setCapsules] = useState<Capsule[]>([]);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [liveMessage, setLiveMessage] = useState("");
  const [themeMode, setThemeMode] = useState<ThemeMode>("auto");
  const [nostalgia, setNostalgiaState] = useState(false);
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission | "unsupported">("default");
  const capsulesRef = useRef<Capsule[]>([]);
  const announced = useRef(new Set<string>());
  const canSave = useRef(true);

  useEffect(() => {
    const loaded = loadCapsuleState();
    canSave.current = loaded.ok;
    if (!loaded.ok) {
      setStorageError("Les capsules enregistrées dans ce navigateur sont illisibles. Rien n'a été écrasé.");
      setCapsules([]);
    } else if (!loaded.seeded) {
      const seeded = seedCapsules();
      saveCapsules(seeded);
      setCapsules(seeded);
    } else {
      setCapsules(loaded.capsules);
    }
    const mode = readThemeMode();
    setThemeMode(mode);
    document.documentElement.dataset.theme = resolveTheme(mode);
    const nostalgiaOn = readNostalgia();
    setNostalgiaState(nostalgiaOn);
    document.documentElement.classList.toggle("nostalgia", nostalgiaOn);
    setNotificationPermission(typeof Notification === "undefined" ? "unsupported" : Notification.permission);
    setReady(true);
  }, []);

  useEffect(() => {
    capsulesRef.current = capsules;
  }, [capsules]);

  useEffect(() => {
    if (!ready) return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      document.documentElement.dataset.theme = resolveTheme(readThemeMode());
    };
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [ready]);

  useEffect(() => {
    if (!ready || !canSave.current) return;
    const check = () => {
      const opened = capsulesRef.current.filter(
        (capsule) => isOpen(capsule) && !capsule.notified && !announced.current.has(capsule.id),
      );
      if (opened.length === 0) return;
      opened.forEach((capsule) => announced.current.add(capsule.id));
      const next = capsulesRef.current.map((capsule) =>
        opened.some((item) => item.id === capsule.id) ? { ...capsule, notified: true } : capsule,
      );
      saveCapsules(next);
      setCapsules(next);
      setNotices((current) => [
        ...opened.map((capsule) => ({
          id: newId(),
          capsuleId: capsule.id,
          title: capsule.title,
          at: Date.now(),
          read: false,
        })),
        ...current,
      ]);
      const message =
        opened.length === 1
          ? `La capsule ${opened[0].title} est ouverte.`
          : `${opened.length} capsules sont ouvertes.`;
      setLiveMessage(message);
      if (typeof Notification !== "undefined" && Notification.permission === "granted") {
        if (opened.length > 3) {
          new Notification("Tempora", { body: message });
        } else {
          opened.forEach((capsule) => new Notification("Une capsule s'ouvre", { body: capsule.title }));
        }
      }
    };
    check();
    const timer = window.setInterval(check, 1000);
    document.addEventListener("visibilitychange", check);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, [ready]);

  const value = useMemo<CapsuleContextValue>(() => {
    const cycleTheme = () => {
      const order: ThemeMode[] = ["auto", "light", "dark"];
      const next = order[(order.indexOf(themeMode) + 1) % order.length];
      writeThemeMode(next);
      setThemeMode(next);
      document.documentElement.dataset.theme = resolveTheme(next);
    };
    const setNostalgia = (on: boolean) => {
      writeNostalgia(on);
      setNostalgiaState(on);
      document.documentElement.classList.toggle("nostalgia", on);
    };
    return {
      ready,
      storageError,
      capsules,
      addCapsule: (capsule) => {
        if (!canSave.current) return;
        setCapsules((current) => {
          const next = [capsule, ...current.filter((item) => item.id !== capsule.id)];
          saveCapsules(next);
          return next;
        });
      },
      removeCapsule: async (id) => {
        const target = capsulesRef.current.find((capsule) => capsule.id === id);
        if (target) {
          await Promise.all(target.media.filter((item) => item.stored).map((item) => deleteBlob(item.id).catch(() => undefined)));
        }
        setCapsules((current) => {
          const next = current.filter((capsule) => capsule.id !== id);
          if (canSave.current) saveCapsules(next);
          return next;
        });
      },
      notices,
      unread: notices.filter((notice) => !notice.read).length,
      markAllRead: () => setNotices((current) => current.map((notice) => ({ ...notice, read: true }))),
      dismissNotice: (id) => setNotices((current) => current.filter((notice) => notice.id !== id)),
      liveMessage,
      notificationPermission,
      requestNotifications: async () => {
        if (typeof Notification === "undefined") {
          setNotificationPermission("unsupported");
          return "unsupported";
        }
        const permission = await Notification.requestPermission();
        setNotificationPermission(permission);
        return permission;
      },
      themeMode,
      cycleTheme,
      nostalgia,
      setNostalgia,
    };
  }, [ready, storageError, capsules, notices, liveMessage, notificationPermission, themeMode, nostalgia]);

  return <CapsuleContext.Provider value={value}>{children}</CapsuleContext.Provider>;
}

export function useCapsules() {
  const context = useContext(CapsuleContext);
  if (!context) throw new Error("useCapsules doit être utilisé dans Providers");
  return context;
}
