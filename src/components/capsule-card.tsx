import Link from "next/link";
import {
  ArrowUpRight,
  Clock,
  Eye,
  FileText,
  Image as ImageIcon,
  Lock,
  Music,
  Sparkles,
  Video,
} from "lucide-react";
import type { Capsule } from "@/lib/types";
import { formatWhen, isOpen, mediaSummary } from "@/lib/time";

export function CapsuleCard({ capsule, now }: { capsule: Capsule; now?: number }) {
  const open = isOpen(capsule, now);
  const hasImages = capsule.media.some((item) => item.kind === "image");
  const hasAudio = capsule.media.some((item) => item.kind === "audio");
  const hasVideo = capsule.media.some((item) => item.kind === "video");
  const hasText = capsule.media.some((item) => item.kind === "text");

  return (
    <Link href={`/capsule/${capsule.id}`} className={`card${open ? " card-open" : " card-sealed"}`}>
      <div className="card-top">
        <span className={open ? "status status-open" : "status status-sealed"}>
          {open ? <Eye size={12} aria-hidden="true" /> : <Lock size={12} aria-hidden="true" />}
          {open ? "Ouverte" : "Scellée"}
        </span>
        <div className="card-badges">
          {capsule.nostalgia && (
            <span className="status status-nostalgia">
              <Sparkles size={11} aria-hidden="true" />
              Nostalgie
            </span>
          )}
          {capsule.isPublic && <span className="status status-public">Publique</span>}
        </div>
        <span className="card-arrow" aria-hidden="true">
          <ArrowUpRight size={16} />
        </span>
      </div>

      <div className="card-body">
        <h3 className="card-title">{capsule.title}</h3>
        <p className="card-recipient">Pour {capsule.recipient}</p>

        <p className="card-desc">
          {open
            ? "Le sceau est levé. Les mémoires sont maintenant accessibles."
            : `Contenu scellé · ${mediaSummary(capsule.media)}`}
        </p>
      </div>

      <div className="card-footer">
        <div className="card-media-chips" aria-label="Médias contenus">
          {hasImages && (
            <span className="media-chip" title="Photos">
              <ImageIcon size={13} aria-hidden="true" />
              <span className="sr-only">Photos</span>
            </span>
          )}
          {hasAudio && (
            <span className="media-chip" title="Musique et voix">
              <Music size={13} aria-hidden="true" />
              <span className="sr-only">Musique et voix</span>
            </span>
          )}
          {hasVideo && (
            <span className="media-chip" title="Vidéo">
              <Video size={13} aria-hidden="true" />
              <span className="sr-only">Vidéo</span>
            </span>
          )}
          {hasText && (
            <span className="media-chip" title="Notes écrites">
              <FileText size={13} aria-hidden="true" />
              <span className="sr-only">Notes écrites</span>
            </span>
          )}
          {capsule.media.length === 0 && <span className="card-media-empty">Lettre seule</span>}
        </div>

        <span className="card-date">
          <Clock size={13} aria-hidden="true" />
          <time dateTime={capsule.openAt}>{formatWhen(capsule.openAt)}</time>
        </span>
      </div>
    </Link>
  );
}
