"use client";

import { useEffect, useState } from "react";
import { FileAudio, FileText, FileVideo, Image as ImageIcon } from "lucide-react";
import { getBlob } from "@/lib/storage";
import type { CapsuleMedia } from "@/lib/types";

function useMediaUrl(item: CapsuleMedia) {
  const [url, setUrl] = useState<string | null>(item.dataUrl ?? null);

  useEffect(() => {
    if (item.dataUrl || !item.stored) return;
    let active = true;
    let objectUrl = "";
    getBlob(item.id)
      .then((blob) => {
        if (!blob || !active) return;
        objectUrl = URL.createObjectURL(blob);
        setUrl(objectUrl);
      })
      .catch(() => setUrl(null));
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [item.dataUrl, item.id, item.stored]);

  return url;
}

export function MediaView({ media, paper = false }: { media: CapsuleMedia[]; paper?: boolean }) {
  if (media.length === 0) return null;
  return (
    <div className={`media-grid${paper ? " media-grid-paper" : ""}`}>
      {media.map((item) => (
        <MediaItem key={item.id} item={item} paper={paper} />
      ))}
    </div>
  );
}

function MediaItem({ item, paper }: { item: CapsuleMedia; paper: boolean }) {
  const url = useMediaUrl(item);

  if (item.kind === "text") {
    return (
      <article className={`note-block span-all${paper ? "" : " media-card"}`}>
        <p className="kicker">
          <FileText size={13} aria-hidden="true" />
          {item.name}
        </p>
        <p>{item.text}</p>
      </article>
    );
  }

  return (
    <figure className={`media-card${item.kind === "audio" ? " span-all" : ""}`}>
      {item.kind === "image" && url && <img src={url} alt={item.name} loading="lazy" />}
      {item.kind === "video" && url && (
        <video controls preload="metadata" src={url} aria-label={`Vidéo : ${item.name}`} />
      )}
      {item.kind === "audio" && url && (
        <audio controls preload="metadata" src={url} aria-label={`Audio : ${item.name}`} />
      )}
      {!url && (
        <div className="media-missing" role="img" aria-label={`Média indisponible : ${item.name}`}>
          {item.kind === "audio" ? (
            <FileAudio size={26} aria-hidden="true" />
          ) : item.kind === "video" ? (
            <FileVideo size={26} aria-hidden="true" />
          ) : (
            <ImageIcon size={26} aria-hidden="true" />
          )}
          <span>Média indisponible sur cet appareil</span>
        </div>
      )}
      <figcaption className="hint">
        {item.kind === "image" ? "Photo" : item.kind === "video" ? "Vidéo" : "Audio"} · {item.name}
      </figcaption>
    </figure>
  );
}
