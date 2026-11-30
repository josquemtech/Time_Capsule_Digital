"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import {
  Bell,
  CheckCheck,
  Compass,
  History,
  Monitor,
  Moon,
  Plus,
  ShieldCheck,
  Sparkles,
  SunMedium,
  X,
} from "lucide-react";
import { useCapsules } from "./providers";
import { ParticleField } from "./particle-field";

const dockLinks = [
  { href: "/", label: "Observatoire", icon: Compass, primary: false },
  { href: "/creer", label: "Sceller", icon: Plus, primary: true },
  { href: "/timeline", label: "Timeline", icon: History, primary: false },
  { href: "/nostalgie", label: "Nostalgie", icon: Sparkles, primary: false },
] as const;

function Brand() {
  return (
    <Link href="/" className="brand" aria-label="Tempora, retour à l'observatoire">
      <span className="brand-mark-wrap" aria-hidden="true">
        <svg className="brand-mark" viewBox="0 0 64 64">
          <circle cx="32" cy="32" r="22" fill="none" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="32" cy="32" r="8" fill="none" stroke="var(--seal)" strokeWidth="3" />
          <path d="M32 12v6M32 46v6M12 32h6M46 32h6" stroke="currentColor" strokeWidth="1.2" />
        </svg>
      </span>
      <span className="brand-copy">
        <span className="brand-name">Tempora</span>
        <small>Time Capsule Digital</small>
      </span>
    </Link>
  );
}

function sectionLabel(pathname: string) {
  if (pathname === "/") return "Observatoire";
  if (pathname.startsWith("/creer")) return "Nouvelle capsule";
  if (pathname.startsWith("/timeline")) return "Ligne du temps";
  if (pathname.startsWith("/nostalgie")) return "Chambre noire";
  if (pathname.startsWith("/capsule")) return "Capsule";
  if (pathname.startsWith("/partage")) return "Capsule partagée";
  return "Tempora";
}

export function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const {
    notices,
    unread,
    markAllRead,
    dismissNotice,
    liveMessage,
    themeMode,
    cycleTheme,
    nostalgia,
    setNostalgia,
    notificationPermission,
    requestNotifications,
    storageError,
  } = useCapsules();
  const [panelOpen, setPanelOpen] = useState(false);
  const [clock, setClock] = useState("");
  const [dateLabel, setDateLabel] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const panelId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const bellRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setPanelOpen(false);
  }, [pathname]);

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setClock(new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" }).format(now));
      setDateLabel(
        new Intl.DateTimeFormat("fr-FR", { weekday: "short", day: "numeric", month: "short" }).format(now),
      );
    };
    tick();
    const timer = window.setInterval(tick, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const newest = notices.find((notice) => !notice.read);
    if (!newest) return;
    setToast(newest.id);
    const timer = window.setTimeout(() => setToast((current) => (current === newest.id ? null : current)), 8000);
    return () => window.clearTimeout(timer);
  }, [notices]);

  useEffect(() => {
    if (!panelOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setPanelOpen(false);
        bellRef.current?.focus();
      }
    };
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node;
      if (panelRef.current?.contains(target) || bellRef.current?.contains(target)) return;
      setPanelOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [panelOpen]);

  const themeLabel =
    themeMode === "auto"
      ? "Thème automatique, selon le système"
      : themeMode === "dark"
        ? "Thème nuit"
        : "Thème jour";
  const ThemeIcon = themeMode === "dark" ? Moon : themeMode === "light" ? SunMedium : Monitor;
  const activeToast = notices.find((notice) => notice.id === toast);

  return (
    <>
      <ParticleField />
      <div className="shell">
        <a className="skip" href="#contenu">
          Aller au contenu
        </a>

        <header className="header">
          <Brand />

          <div className="header-context" aria-hidden="true">
            <span className="header-context-dot" />
            <span>{sectionLabel(pathname)}</span>
          </div>

          <div className="actions">
            <p className="clock">
              <span className="clock-date">{dateLabel}</span>
              <b className="clock-time">{clock || "--:--"}</b>
            </p>

            <button
              className="icon-btn"
              type="button"
              aria-pressed={nostalgia}
              aria-label={nostalgia ? "Désactiver le mode nostalgie" : "Activer le mode nostalgie"}
              title={nostalgia ? "Quitter le mode nostalgie" : "Activer le mode nostalgie"}
              onClick={() => setNostalgia(!nostalgia)}
            >
              <Sparkles size={18} />
            </button>

            <button
              className="icon-btn"
              type="button"
              aria-label={themeLabel}
              title={`${themeLabel} — cliquer pour changer`}
              onClick={cycleTheme}
            >
              <ThemeIcon size={18} />
            </button>

            <button
              ref={bellRef}
              className="icon-btn"
              type="button"
              aria-expanded={panelOpen}
              aria-controls={panelId}
              aria-label={unread ? `${unread} ouverture${unread > 1 ? "s" : ""} non lue${unread > 1 ? "s" : ""}` : "Ouvertures de capsules"}
              onClick={() => setPanelOpen((open) => !open)}
            >
              <Bell size={18} />
              {unread > 0 && <span className="badge">{unread}</span>}
            </button>
          </div>

          {panelOpen && (
            <div className="panel" id={panelId} ref={panelRef} role="region" aria-label="Notifications">
              <div className="panel-head">
                <div>
                  <h2>Ouvertures</h2>
                  <p className="hint">Tempora surveille les dates pendant que cette page est ouverte.</p>
                </div>
                <button className="icon-btn icon-btn-small" type="button" aria-label="Fermer les notifications" onClick={() => setPanelOpen(false)}>
                  <X size={16} />
                </button>
              </div>

              {notificationPermission === "unsupported" ? (
                <p className="hint panel-note">Ce navigateur ne propose pas de notifications système.</p>
              ) : notificationPermission === "granted" ? (
                <p className="hint panel-note">Les alertes du navigateur sont actives.</p>
              ) : (
                <button
                  className="btn btn-ghost btn-small"
                  type="button"
                  onClick={() => void requestNotifications()}
                  style={{ marginTop: "0.75rem" }}
                >
                  <Bell size={15} />
                  Autoriser les notifications
                </button>
              )}

              {notices.length > 0 && (
                <div className="panel-actions">
                  <span className="hint">{notices.length} ouverture{notices.length > 1 ? "s" : ""}</span>
                  {unread > 0 && (
                    <button className="panel-link" type="button" onClick={markAllRead}>
                      <CheckCheck size={14} />
                      Tout marquer comme lu
                    </button>
                  )}
                </div>
              )}

              <div className="notice-list">
                {notices.length === 0 && (
                  <div className="notice-empty">
                    <Bell size={20} />
                    <p className="hint">Aucune capsule ne s&apos;est ouverte depuis votre arrivée.</p>
                  </div>
                )}
                {notices.map((notice) => (
                  <Link
                    key={notice.id}
                    href={`/capsule/${notice.capsuleId}`}
                    className={notice.read ? "notice" : "notice notice-unread"}
                    onClick={() => dismissNotice(notice.id)}
                  >
                    <span className="notice-dot" aria-hidden="true" />
                    <span>
                      <strong>{notice.title}</strong>
                      <span className="hint">Le sceau est levé.</span>
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </header>

        <main id="contenu" tabIndex={-1}>
          {storageError && (
            <div className="storage-alert" role="alert">
              <ShieldCheck size={18} />
              <p>{storageError}</p>
            </div>
          )}
          <div key={pathname} className="page-transition">
            {children}
          </div>
        </main>

        <footer className="footer">
          <p className="footer-status">
            <span className="footer-dot" aria-hidden="true" />
            Stockage local · Aucun serveur
          </p>
          <p>Tempora · Vos souvenirs, à votre rythme.</p>
        </footer>

        <nav className="dock" aria-label="Navigation principale">
          {dockLinks.map((link) => {
            const active =
              pathname === link.href ||
              (link.href !== "/" &&
                (pathname.startsWith(link.href) ||
                  (link.href === "/timeline" && (pathname.startsWith("/capsule") || pathname.startsWith("/partage")))));
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`dock-item${link.primary ? " dock-item-primary" : ""}`}
                aria-current={active ? "page" : undefined}
              >
                <span className="dock-icon">
                  <Icon size={20} strokeWidth={1.8} />
                </span>
                <span className="dock-label">{link.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="sr-only" aria-live="polite">
          {liveMessage}
        </div>

        {activeToast && (
          <div className="toast" role="status">
            <div className="toast-copy">
              <span className="toast-kicker">
                <Sparkles size={13} />
                Une capsule s&apos;ouvre
              </span>
              <strong>{activeToast.title}</strong>
            </div>
            <div className="toast-actions">
              <Link href={`/capsule/${activeToast.capsuleId}`} onClick={() => setToast(null)}>
                La découvrir
              </Link>
              <button type="button" aria-label="Masquer la notification" onClick={() => setToast(null)}>
                <X size={15} />
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
