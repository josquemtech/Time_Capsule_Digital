"use client";

import { useId, useRef, useState } from "react";
import { FileAudio, FileImage, FileText, FileVideo, Plus, Upload, X } from "lucide-react";
import { newId } from "@/lib/id";
import { formatBytes } from "@/lib/time";
import type { MediaKind } from "@/lib/types";

export interface DraftMedia {
  id: string;
  kind: MediaKind;
  name: string;
  text?: string;
  mime?: string;
  file?: File;
  previewUrl?: string;
}

const ACCEPT = "image/*,video/mp4,video/webm,video/quicktime,audio/mpeg,audio/wav,audio/ogg,audio/mp4,audio/aac,.m4a";
const MAX_ITEMS = 12;

function kindFrom(file: File): MediaKind | null {
  if (file.type.startsWith("image/")) return "image";
  if (file.type.startsWith("video/")) return "video";
  if (file.type.startsWith("audio/")) return "audio";
  return null;
}

function KindIcon({ kind }: { kind: MediaKind }) {
  if (kind === "video") return <FileVideo size={18} aria-hidden="true" />;
  if (kind === "audio") return <FileAudio size={18} aria-hidden="true" />;
  if (kind === "text") return <FileText size={18} aria-hidden="true" />;
  return <FileImage size={18} aria-hidden="true" />;
}

export function Dropzone({
  items,
  onChange,
  error,
}: {
  items: DraftMedia[];
  onChange: (items: DraftMedia[]) => void;
  error?: string;
}) {
  const inputId = useId();
  const noteId = useId();
  const hintId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [note, setNote] = useState("");
  const [localError, setLocalError] = useState("");

  const addFiles = (files: FileList | File[]) => {
    const next = [...items];
    const errors: string[] = [];
    Array.from(files).forEach((file) => {
      if (next.length >= MAX_ITEMS) {
        errors.push(`Douze souvenirs maximum par capsule.`);
        return;
      }
      const kind = kindFrom(file);
      if (!kind) {
        errors.push(`${file.name} n'est pas une photo, une vidéo ou une musique reconnue.`);
        return;
      }
      const limit = kind === "image" ? 20 * 1024 * 1024 : 40 * 1024 * 1024;
      if (file.size > limit) {
        errors.push(`${file.name} dépasse ${kind === "image" ? "20" : "40"} Mo.`);
        return;
      }
      next.push({
        id: newId(),
        kind,
        name: file.name,
        mime: file.type,
        file,
        previewUrl: kind === "image" ? URL.createObjectURL(file) : undefined,
      });
    });
    setLocalError(errors[0] ?? "");
    onChange(next);
  };

  const remove = (id: string) => {
    const target = items.find((item) => item.id === id);
    if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
    onChange(items.filter((item) => item.id !== id));
  };

  const addNote = () => {
    const body = note.trim();
    if (!body) return;
    if (items.length >= MAX_ITEMS) {
      setLocalError("Douze souvenirs maximum par capsule.");
      return;
    }
    onChange([...items, { id: newId(), kind: "text", name: "Note", text: body }]);
    setNote("");
    setLocalError("");
  };

  const message = error || localError;

  return (
    <div className="dropzone" role="group" aria-labelledby={`${inputId}-label`}>
      <div
        className={over ? "drop over" : "drop"}
        onDragOver={(event) => {
          event.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(event) => {
          event.preventDefault();
          setOver(false);
          addFiles(event.dataTransfer.files);
        }}
      >
        <div className="dropzone-head">
          <span className="dropzone-icon" aria-hidden="true">
            <Upload size={22} />
          </span>
          <div>
            <p id={`${inputId}-label`} className="dropzone-title">
              Déposez vos souvenirs ici
            </p>
            <p className="hint" id={hintId}>
              Photos, vidéos ou musiques · 12 fichiers max · images allégées automatiquement.
            </p>
          </div>
        </div>

        <button
          type="button"
          className="btn btn-ghost btn-small"
          onClick={() => inputRef.current?.click()}
          aria-describedby={hintId}
        >
          <Plus size={16} aria-hidden="true" />
          Parcourir les fichiers
        </button>
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          multiple
          accept={ACCEPT}
          className="visually-hidden"
          onChange={(event) => {
            if (event.target.files) addFiles(event.target.files);
            event.target.value = "";
          }}
        />
      </div>

      {items.length > 0 && (
        <ul className="dropzone-list">
          {items.map((item) => (
            <li key={item.id} className="dropzone-item">
              {item.previewUrl ? (
                <img src={item.previewUrl} alt="" className="dropzone-thumb" />
              ) : (
                <span className="dropzone-thumb dropzone-thumb-icon" aria-hidden="true">
                  <KindIcon kind={item.kind} />
                </span>
              )}
              <span className="dropzone-meta">
                <strong>{item.kind === "text" ? "Note écrite" : item.name}</strong>
                <span className="hint">
                  {item.file ? formatBytes(item.file.size) : item.text?.slice(0, 90)}
                </span>
              </span>
              <button
                className="icon-btn icon-btn-small"
                type="button"
                aria-label={`Retirer ${item.kind === "text" ? "la note" : item.name}`}
                onClick={() => remove(item.id)}
              >
                <X size={15} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="dropzone-note">
        <label htmlFor={noteId} className="field-label">
          <FileText size={15} aria-hidden="true" />
          Ajouter un texte
        </label>
        <textarea
          id={noteId}
          value={note}
          maxLength={2000}
          rows={2}
          onChange={(event) => setNote(event.target.value)}
          placeholder="Une liste, une adresse, quelques lignes…"
        />
        <div className="dropzone-note-foot">
          <span className="hint">{note.length} / 2000</span>
          <button className="btn btn-ghost btn-small" type="button" onClick={addNote} disabled={!note.trim()}>
            <Plus size={15} aria-hidden="true" />
            Joindre ce texte
          </button>
        </div>
      </div>

      <p className="dropzone-count hint">
        {items.length} / {MAX_ITEMS} souvenir{items.length > 1 ? "s" : ""} attaché{items.length > 1 ? "s" : ""}
      </p>

      {message && (
        <p className="error-text" role="alert" aria-live="polite">
          {message}
        </p>
      )}
    </div>
  );
}
