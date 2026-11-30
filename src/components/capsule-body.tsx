"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  Check,
  Clock,
  Copy,
  Lock,
  Share2,
  Shield,
  Trash2,
  User,
} from "lucide-react";
import { Countdown } from "./countdown";
import { MediaView } from "./media-view";
import { WaxSeal } from "./wax-seal";
import { useCapsules } from "./providers";
import { encodeShare } from "@/lib/share";
import type { Capsule } from "@/lib/types";
import { formatWhen, isOpen, mediaSummary } from "@/lib/time";

export function CapsuleBody({
  capsule,
  shared = false,
  filesStayLocal = false,
}: {
  capsule: Capsule;
  shared?: boolean;
  filesStayLocal?: boolean;
}) {
  const open = isOpen(capsule);
  const router = useRouter();
  const { removeCapsule } = useCapsules();
  const [copied, setCopied] = useState(false);
  const [shareError, setShareError] = useState("");
  const [confirming, setConfirming] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 3500);
    return () => window.clearTimeout(timer);
  }, [copied]);

  useEffect(() => {
    if (!confirming) return;
    previousFocus.current = document.activeElement as HTMLElement | null;
    const dialog = dialogRef.current;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setConfirming(false);
        return;
      }
      if (event.key !== "Tab" || !dialog) return;
      const focusable = dialog.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      previousFocus.current?.focus();
    };
  }, [confirming]);

  const copyLink = async () => {
    const payload = encodeShare(capsule);
    if (!payload) {
      setShareError("La lettre est trop volumineuse pour être encodée dans un lien unique.");
      return;
    }
    const url = `${window.location.origin}/partage/${capsule.id}#${payload}`;
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        await navigator.clipboard.writeText(url);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = url;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      setCopied(true);
      setShareError("");
    } catch {
      setShareError(url);
    }
  };

  const share = async () => {
    const payload = encodeShare(capsule);
    if (!payload) {
      setShareError("La lettre est trop longue pour tenir dans un lien.");
      return;
    }
    const url = `${window.location.origin}/partage/${capsule.id}#${payload}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: capsule.title, text: "Une capsule temporelle Tempora vous attend", url });
        return;
      } catch {
        return;
      }
    }
    await copyLink();
  };

  return (
    <section className="page capsule-page">
      <div className="capsule-topbar">
        <Link href="/timeline" className="back-link">
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Retour à la timeline</span>
        </Link>
        {shared && (
          <span className="status status-public">
            <Share2 size={11} aria-hidden="true" />
            Lien partagé
          </span>
        )}
      </div>

      {open ? (
        <article className="letter-sheet window">
          <div className="window-bar">
            <span className="window-dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span className="window-title">Lettre ouverte — {capsule.title}</span>
            <span className="window-meta">Sceau levé</span>
          </div>

          <div className="window-body">
            <div className="letter-head">
              <span className="live-pill live-pill-open">
                <span className="live-dot" aria-hidden="true" />
                Capsule déverrouillée
              </span>
              <span className="hint">Statut : ouverte</span>
            </div>

            <h1>{capsule.title}</h1>

            <dl className="meta">
              <div>
                <dt>
                  <User size={13} aria-hidden="true" />
                  Destinataire
                </dt>
                <dd>{capsule.recipient}</dd>
              </div>
              <div>
                <dt>
                  <Clock size={13} aria-hidden="true" />
                  Ouverte le
                </dt>
                <dd>
                  <time dateTime={capsule.openAt}>{formatWhen(capsule.openAt)}</time>
                </dd>
              </div>
              <div>
                <dt>
                  <Calendar size={13} aria-hidden="true" />
                  Scellée à l&apos;origine
                </dt>
                <dd>
                  <time dateTime={capsule.createdAt}>{formatWhen(capsule.createdAt)}</time>
                </dd>
              </div>
            </dl>

            <div className="letter-content-box">
              <p className="letter">{capsule.message}</p>
            </div>

            <MediaView media={capsule.media} paper />

            {filesStayLocal && (capsule.shareHasLocalMedia || capsule.media.some((item) => item.kind !== "text")) && (
              <p className="letter-note">
                <Lock size={14} aria-hidden="true" />
                Les photos, vidéos et musiques restent sur l&apos;appareil créateur. Ce lien transporte la
                lettre et les textes.
              </p>
            )}
          </div>
        </article>
      ) : (
        <article className="vault window">
          <div className="window-bar">
            <span className="window-dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span className="window-title">Vault — capsule scellée</span>
            <span className="window-meta">Verrouillé</span>
          </div>

          <div className="window-body vault-body">
            <div className="vault-seal-wrapper">
              <WaxSeal />
            </div>

            <p className="kicker">Sceau temporel actif</p>
            <h1 className="compact">{capsule.title}</h1>

            <p className="hint vault-copy">
              Cette capsule a été scellée pour <strong>{capsule.recipient}</strong>. Son contenu (
              {mediaSummary(capsule.media)}) demeure inaccessible jusqu&apos;au décompte final.
            </p>

            <div className="vault-countdown">
              <Countdown target={capsule.openAt} created={capsule.createdAt} />
            </div>

            <div className="vault-meta-info">
              <span className="vault-security">
                <Shield size={14} aria-hidden="true" />
                Chiffrement local · Inviolable avant terme
              </span>
            </div>
          </div>
        </article>
      )}

      <div className="capsule-action-bar">
        <Link className="btn btn-ghost" href="/timeline">
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Timeline</span>
        </Link>

        {!shared && capsule.isPublic && (
          <>
            <button className="btn btn-gold" type="button" onClick={() => void share()}>
              <Share2 size={16} aria-hidden="true" />
              <span>Partager</span>
            </button>
            <button className="btn btn-ghost" type="button" onClick={() => void copyLink()}>
              {copied ? <Check size={16} className="copy-ok" aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
              <span>{copied ? "Lien copié !" : "Copier le lien"}</span>
            </button>
          </>
        )}

        {!shared && (
          <button className="btn btn-danger ml-auto" type="button" onClick={() => setConfirming(true)}>
            <Trash2 size={16} aria-hidden="true" />
            <span>Détruire</span>
          </button>
        )}
      </div>

      {shareError && !shareError.startsWith("http") && (
        <p className="error-text text-center mt-3" role="alert">
          {shareError}
        </p>
      )}

      {shareError.startsWith("http") && (
        <div className="share-fallback" role="alert">
          <p className="hint">Copie automatique impossible. Sélectionnez puis copiez ce lien :</p>
          <input
            readOnly
            value={shareError}
            aria-label="Lien de partage à copier"
            onFocus={(event) => event.currentTarget.select()}
            onClick={(event) => event.currentTarget.select()}
          />
        </div>
      )}

      <p className="sr-only" aria-live="polite">
        {copied ? "Lien copié" : ""}
      </p>

      {confirming && (
        <div
          className="dialog-back"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setConfirming(false);
          }}
        >
          <div
            className="dialog window"
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="destroy-title"
            aria-describedby="destroy-desc"
          >
            <div className="window-bar">
              <span className="window-dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <span className="window-title">Confirmation</span>
            </div>
            <div className="window-body">
              <span className="dialog-icon" aria-hidden="true">
                <AlertTriangle size={24} />
              </span>
              <h2 id="destroy-title">Détruire définitivement ?</h2>
              <p className="hint" id="destroy-desc">
                Cette action supprimera irrévocablement la lettre, les photos et les enregistrements
                associés de ce navigateur. Le sceau sera brisé à jamais.
              </p>
              <div className="dialog-actions">
                <button className="btn btn-ghost" type="button" onClick={() => setConfirming(false)} autoFocus>
                  Annuler
                </button>
                <button
                  className="btn btn-danger"
                  type="button"
                  onClick={() => {
                    void removeCapsule(capsule.id).then(() => router.push("/timeline"));
                  }}
                >
                  Confirmer la destruction
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
