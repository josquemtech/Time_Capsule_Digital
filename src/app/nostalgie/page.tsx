"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, Image as ImageIcon, Sparkles } from "lucide-react";
import { useCapsules } from "@/components/providers";
import { getBlob } from "@/lib/storage";
import type { Capsule } from "@/lib/types";
import { excerpt, formatDay, isOpen } from "@/lib/time";

function Frame({ capsule, index }: { capsule: Capsule; index: number }) {
  const photo = capsule.media.find((item) => item.kind === "image");
  const [url, setUrl] = useState<string | null>(photo?.dataUrl ?? null);

  useEffect(() => {
    if (!photo || photo.dataUrl || !photo.stored) return;
    let active = true;
    let objectUrl = "";
    getBlob(photo.id)
      .then((blob) => {
        if (!blob || !active) return;
        objectUrl = URL.createObjectURL(blob);
        setUrl(objectUrl);
      })
      .catch(() => undefined);
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [photo]);

  return (
    <article className="film-card" style={{ animationDelay: `${index * 60}ms` }}>
      <Link href={`/capsule/${capsule.id}`} className="film-link">
        <div className="film-photo">
          {url ? (
            <img src={url} alt={photo?.name || `Souvenir de ${capsule.title}`} loading="lazy" />
          ) : (
            <span className="film-placeholder" aria-hidden="true">
              <ImageIcon size={30} />
            </span>
          )}
          <span className="film-shade" aria-hidden="true" />
        </div>
        <div className="film-copy">
          <p className="film-date">{formatDay(capsule.openAt)}</p>
          <h2>{capsule.title}</h2>
          <p className="film-excerpt">{excerpt(capsule.message, 190)}</p>
          <span className="film-open">
            Relire la capsule
            <ArrowUpRight size={15} aria-hidden="true" />
          </span>
        </div>
      </Link>
    </article>
  );
}

export default function NostalgiaPage() {
  const { ready, capsules, nostalgia, setNostalgia } = useCapsules();
  const opened = capsules.filter((capsule) => isOpen(capsule) && capsule.nostalgia);
  const reel = opened.length > 0 ? opened : capsules.filter((capsule) => isOpen(capsule));

  return (
    <div className="page nostalgia-scene">
      <header className="page-head">
        <div>
          <p className="eyebrow">Chambre noire</p>
          <h1 className="compact">Le mode nostalgie</h1>
          <p className="lead">
            Grain, vignette, sépia. Les capsules marquées pour cette chambre défilent comme des épreuves
            déjà tirées.
          </p>
        </div>
        <button
          className="btn btn-gold"
          type="button"
          aria-pressed={nostalgia}
          onClick={() => setNostalgia(!nostalgia)}
        >
          <Sparkles size={17} />
          <span>{nostalgia ? "Quitter le grain global" : "Étendre le grain à tout le site"}</span>
        </button>
      </header>

      <div className="nostalgia-window window">
        <div className="window-bar">
          <span className="window-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className="window-title">Chambre noire — tirages récents</span>
          <span className="window-meta">{reel.length} tirage{reel.length > 1 ? "s" : ""}</span>
        </div>

        <div className="window-body">
          {!ready ? (
            <div className="film" aria-busy="true">
              <div className="skeleton" style={{ height: "22rem" }} />
              <div className="skeleton" style={{ height: "22rem" }} />
            </div>
          ) : reel.length === 0 ? (
            <div className="empty-state-body">
              <span className="empty-icon" aria-hidden="true">
                <ImageIcon size={30} />
              </span>
              <h2>Aucune capsule ouverte pour le moment.</h2>
              <p className="hint">Le passé se remplira tout seul. En attendant, scellez un souvenir.</p>
              <Link className="btn btn-gold" href="/creer">
                Sceller une capsule
              </Link>
            </div>
          ) : (
            <div className="film">
              {reel
                .slice()
                .sort((a, b) => +new Date(b.openAt) - +new Date(a.openAt))
                .map((capsule, index) => (
                  <Frame key={capsule.id} capsule={capsule} index={index} />
                ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
