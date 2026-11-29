"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Calendar,
  FileText,
  Globe2,
  Image as ImageIcon,
  Lock,
  Sparkles,
  User,
} from "lucide-react";
import { Dropzone, type DraftMedia } from "@/components/dropzone";
import { Countdown } from "@/components/countdown";
import { WaxSeal } from "@/components/wax-seal";
import { useCapsules } from "@/components/providers";
import { newId } from "@/lib/id";
import { compressImage, putBlob } from "@/lib/storage";
import type { CapsuleMedia } from "@/lib/types";
import { defaultOpenInput, mediaSummary, toLocalInput } from "@/lib/time";

export default function CreatePage() {
  const router = useRouter();
  const { addCapsule, storageError } = useCapsules();
  const [title, setTitle] = useState("");
  const [recipient, setRecipient] = useState("Moi, dans le futur");
  const [message, setMessage] = useState("");
  const [openAt, setOpenAt] = useState("");
  const [minOpenAt, setMinOpenAt] = useState("");
  const [isPublic, setIsPublic] = useState(false);
  const [nostalgia, setNostalgia] = useState(false);
  const [ack, setAck] = useState(false);
  const [items, setItems] = useState<DraftMedia[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [sealing, setSealing] = useState(false);

  useEffect(() => {
    setOpenAt(defaultOpenInput());
    setMinOpenAt(toLocalInput(new Date(Date.now() + 60_000)));
  }, []);

  useEffect(() => {
    const order = ["title", "recipient", "openAt", "message", "ack"];
    const first = order.find((key) => errors[key]);
    if (first) document.getElementById(`capsule-${first}`)?.focus();
  }, [errors]);

  const openDate = openAt ? new Date(openAt) : null;
  const openValid = !!openDate && !Number.isNaN(openDate.getTime());

  const setPreset = (days: number) => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
    setOpenAt(date.toISOString().slice(0, 16));
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (title.trim().length < 2) nextErrors.title = "Donnez un titre d'au moins deux caractères.";
    if (title.trim().length > 80) nextErrors.title = "80 caractères maximum.";
    if (!recipient.trim()) nextErrors.recipient = "Indiquez un destinataire.";
    if (!message.trim()) nextErrors.message = "La lettre ne peut pas être vide.";
    if (message.trim().length > 5000) nextErrors.message = "5 000 caractères maximum.";
    if (!openValid || !openDate || openDate.getTime() < Date.now() + 30_000) {
      nextErrors.openAt = "Choisissez une date au moins une minute dans le futur.";
    }
    if (!ack) nextErrors.ack = "Confirmez que le contenu restera inaccessible jusqu'à l'échéance.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setFormError("La capsule comporte des éléments incomplets.");
      return;
    }
    setFormError("");
    setSealing(true);
    try {
      const media: CapsuleMedia[] = [];
      for (const item of items) {
        if (item.kind === "text") {
          media.push({ id: item.id, kind: "text", name: item.name, text: item.text?.trim() });
          continue;
        }
        if (!item.file) continue;
        let blob: Blob = item.file;
        let mime = item.mime;
        if (item.kind === "image") {
          try {
            blob = await compressImage(item.file);
            mime = blob.type || mime;
          } catch {
            blob = item.file;
          }
        }
        await putBlob(item.id, blob);
        media.push({ id: item.id, kind: item.kind, name: item.name, mime, stored: true });
      }
      const id = crypto.randomUUID();
      addCapsule({
        id,
        title: title.trim(),
        recipient: recipient.trim(),
        message: message.trim(),
        openAt: openDate!.toISOString(),
        createdAt: new Date().toISOString(),
        isPublic,
        nostalgia,
        media,
        notified: false,
      });
      window.setTimeout(() => router.push(`/capsule/${id}`), 1200);
    } catch {
      setSealing(false);
      setFormError("Le scellage a échoué. Les fichiers n'ont pas pu être stockés localement.");
    }
  };

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">Nouvelle création</p>
          <h1 className="compact">Sceller une capsule temporelle</h1>
          <p className="lead">
            Déposez vos secrets, photos, enregistrements et souhaits. L&apos;application scelle les
            fichiers dans le verre liquide de votre navigateur jusqu&apos;à l&apos;instant précis choisi.
          </p>
        </div>
      </header>

      {storageError && (
        <div className="storage-alert" role="alert">
          <AlertCircle size={18} />
          <p>{storageError}</p>
        </div>
      )}

      <div className="layout-2 form-layout">
        <form
          className="sheet form-sheet window"
          onSubmit={(event) => void submit(event)}
          noValidate
          aria-busy={sealing}
        >
          <div className="window-bar">
            <span className="window-dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span className="window-title">Composer — nouvelle capsule</span>
          </div>

          <div className="window-body form-grid">
            <div className="field">
              <label htmlFor="capsule-title" className="field-label">
                <FileText size={15} aria-hidden="true" />
                Titre de la capsule <span aria-hidden="true">*</span>
              </label>
              <input
                id="capsule-title"
                type="text"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Ex. Lettre pour mes 30 ans, Été 2026 à Tokyo…"
                aria-invalid={!!errors.title}
                aria-describedby={errors.title ? "capsule-title-error" : undefined}
                aria-required="true"
                maxLength={80}
                required
              />
              {errors.title && (
                <p id="capsule-title-error" className="error-text" role="alert">
                  {errors.title}
                </p>
              )}
            </div>

            <div className="field">
              <label htmlFor="capsule-recipient" className="field-label">
                <User size={15} aria-hidden="true" />
                Destinataire prévu <span aria-hidden="true">*</span>
              </label>
              <input
                id="capsule-recipient"
                type="text"
                value={recipient}
                onChange={(event) => setRecipient(event.target.value)}
                placeholder="Ex. Moi-même, Sophie, mon futur fils…"
                aria-invalid={!!errors.recipient}
                aria-describedby={errors.recipient ? "capsule-recipient-error" : undefined}
                aria-required="true"
                maxLength={80}
                required
              />
              {errors.recipient && (
                <p id="capsule-recipient-error" className="error-text" role="alert">
                  {errors.recipient}
                </p>
              )}
            </div>

            <div className="field">
              <label htmlFor="capsule-openAt" className="field-label">
                <Calendar size={15} aria-hidden="true" />
                Date et heure de déverrouillage <span aria-hidden="true">*</span>
              </label>
              <input
                id="capsule-openAt"
                type="datetime-local"
                value={openAt}
                min={minOpenAt}
                onChange={(event) => setOpenAt(event.target.value)}
                aria-invalid={!!errors.openAt}
                aria-describedby={errors.openAt ? "capsule-openAt-error" : "capsule-openAt-hint"}
                aria-required="true"
                required
              />
              <div className="preset-row">
                {[7, 30, 180, 365, 1825].map((days) => (
                  <button key={days} type="button" onClick={() => setPreset(days)} className="preset-chip">
                    {days === 7 ? "Dans 7 jours" : days === 30 ? "Dans 1 mois" : days === 180 ? "Dans 6 mois" : days === 365 ? "Dans 1 an" : "Dans 5 ans"}
                  </button>
                ))}
              </div>
              <p id="capsule-openAt-hint" className="hint">
                Le sceau ne pourra plus être levé avant cette date, même par vous.
              </p>
              {errors.openAt && (
                <p id="capsule-openAt-error" className="error-text" role="alert">
                  {errors.openAt}
                </p>
              )}
            </div>

            <div className="field">
              <label htmlFor="capsule-message" className="field-label">
                <Sparkles size={15} aria-hidden="true" />
                Votre message personnel <span aria-hidden="true">*</span>
              </label>
              <textarea
                id="capsule-message"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Racontez qui vous êtes en ce moment précis, ce que vous ressentez, vos doutes, vos espoirs ou ce que vous ne devez jamais oublier…"
                rows={7}
                aria-invalid={!!errors.message}
                aria-describedby={errors.message ? "capsule-message-error" : "capsule-message-hint"}
                aria-required="true"
                maxLength={5000}
                required
              />
              <div className="field-foot">
                <span id="capsule-message-hint" className="hint">
                  Privé jusqu&apos;à la date d&apos;ouverture
                </span>
                <span className="hint tabular-nums">{message.length} / 5000</span>
              </div>
              {errors.message && (
                <p id="capsule-message-error" className="error-text" role="alert">
                  {errors.message}
                </p>
              )}
            </div>

            <div className="field">
              <span className="field-label">
                <ImageIcon size={15} aria-hidden="true" />
                Médias &amp; souvenirs attachés
              </span>
              <Dropzone items={items} onChange={setItems} />
            </div>

            <div className="switch-group">
              <div className="switch-row">
                <div>
                  <p className="switch-title" id="capsule-public-label">
                    <Globe2 size={15} aria-hidden="true" />
                    Rendre cette capsule partageable
                  </p>
                  <p className="hint" id="capsule-public-hint">
                    Permet d&apos;obtenir un lien public dès son ouverture.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={isPublic}
                  aria-labelledby="capsule-public-label"
                  aria-describedby="capsule-public-hint"
                  onClick={() => setIsPublic(!isPublic)}
                  className="switch"
                >
                  <span className="switch-knob" />
                </button>
              </div>

              <div className="switch-row">
                <div>
                  <p className="switch-title" id="capsule-nostalgia-label">
                    <Sparkles size={15} aria-hidden="true" />
                    Activer la chambre noire
                  </p>
                  <p className="hint" id="capsule-nostalgia-hint">
                    Applique un traitement sépia chaud et un grain argentique à l&apos;ouverture.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={nostalgia}
                  aria-labelledby="capsule-nostalgia-label"
                  aria-describedby="capsule-nostalgia-hint"
                  onClick={() => setNostalgia(!nostalgia)}
                  className="switch"
                >
                  <span className="switch-knob" />
                </button>
              </div>
            </div>

            <div className="check-wrap">
              <label className="check" htmlFor="capsule-ack">
                <input
                  id="capsule-ack"
                  type="checkbox"
                  checked={ack}
                  onChange={(event) => setAck(event.target.checked)}
                  aria-invalid={!!errors.ack}
                  aria-describedby={errors.ack ? "capsule-ack-error" : undefined}
                  required
                />
                <span>
                  Je comprends que cette capsule sera scellée et inaccessible jusqu&apos;à la date
                  programmée.
                </span>
              </label>
              {errors.ack && (
                <p id="capsule-ack-error" className="error-text" role="alert">
                  {errors.ack}
                </p>
              )}
            </div>

            {formError && (
              <div className="form-error" id="capsule-form-error" role="alert">
                <AlertCircle size={16} aria-hidden="true" />
                <span>{formError}</span>
              </div>
            )}

            <button
              className="btn btn-gold btn-large"
              type="submit"
              disabled={sealing || !!storageError}
              aria-describedby={formError ? "capsule-form-error" : undefined}
            >
              <Lock size={18} aria-hidden="true" />
              <span>{sealing ? "Scellage cryptographique…" : "Sceller la capsule dans le verre"}</span>
            </button>
          </div>
        </form>

        <aside className="composer window sticky-preview" aria-label="Aperçu de la capsule">
          <div className="window-bar">
            <span className="window-dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span className="window-title">Aperçu en temps réel</span>
          </div>

          <div className="window-body">
            <div className="composer-preview-header">
              <span className="live-pill">
                <span className="live-dot" aria-hidden="true" />
                Simulation
              </span>
              <span className="hint">Rien n&apos;est encore scellé</span>
            </div>

            <div className="composer-seal">
              <WaxSeal />
              <h2>{title.trim() || "Titre de la capsule"}</h2>
              <p className="hint">Pour {recipient.trim() || "Destinataire"}</p>
            </div>

            {openValid && openDate && openDate.getTime() > Date.now() ? (
              <div className="composer-countdown">
                <p className="kicker">Compte à rebours avant déverrouillage</p>
                <Countdown target={openDate.toISOString()} />
              </div>
            ) : (
              <p className="hint composer-hint">La date d&apos;ouverture apparaîtra ici.</p>
            )}

            <div className="composer-summary">
              <div className="summary-row">
                <span>Médias joints</span>
                <b>{items.length === 0 ? "Aucun" : mediaSummary(items)}</b>
              </div>
              <div className="summary-row">
                <span>Mode partage</span>
                <b>{isPublic ? "Public avec lien" : "Strictement privé"}</b>
              </div>
              <div className="summary-row">
                <span>Traitement nostalgie</span>
                <b>{nostalgia ? "Oui (argentique)" : "Standard"}</b>
              </div>
            </div>

            <p className="composer-note">
              <Lock size={14} aria-hidden="true" />
              Tout reste dans ce navigateur. Aucun fichier n&apos;est envoyé à un serveur.
            </p>
          </div>
        </aside>
      </div>

      {sealing && (
        <div className="seal-overlay" role="status" aria-live="assertive">
          <div className="seal-animate-wrapper">
            <WaxSeal />
          </div>
          <p className="seal-overlay-title">Verrouillage de la capsule…</p>
          <p className="hint seal-overlay-hint">
            Les fragments sont encapsulés et protégés. Votre voyage dans le temps commence maintenant.
          </p>
        </div>
      )}
    </div>
  );
}
