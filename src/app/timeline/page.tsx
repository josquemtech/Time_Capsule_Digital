"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowUpRight,
  CalendarDays,
  Eye,
  Globe2,
  Lock,
  Plus,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { useCapsules } from "@/components/providers";
import { seedCapsules } from "@/lib/seed";
import { dateParts, isOpen, mediaSummary, yearOf } from "@/lib/time";

const filters = [
  { id: "toutes", label: "Toutes" },
  { id: "scellees", label: "Scellées" },
  { id: "ouvertes", label: "Ouvertes" },
  { id: "publiques", label: "Publiques" },
] as const;

export default function TimelinePage() {
  const { ready, capsules, addCapsule } = useCapsules();
  const [filter, setFilter] = useState<(typeof filters)[number]["id"]>("toutes");

  const visible = capsules
    .filter((capsule) => {
      if (filter === "scellees") return !isOpen(capsule);
      if (filter === "ouvertes") return isOpen(capsule);
      if (filter === "publiques") return capsule.isPublic;
      return true;
    })
    .sort((a, b) => +new Date(a.openAt) - +new Date(b.openAt));

  let lastYear = "";

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">Chronologie</p>
          <h1 className="compact">La ligne du temps</h1>
          <p className="lead">
            Chaque point est une date d&apos;ouverture. Le passé est lisible, l&apos;avenir reste fermé.
          </p>
        </div>
        <Link className="btn btn-gold" href="/creer">
          <Plus size={17} />
          <span>Nouvelle capsule</span>
        </Link>
      </header>

      <div className="timeline-toolbar">
        <div className="filters" role="group" aria-label="Filtrer les capsules">
          {filters.map((item) => (
            <button
              key={item.id}
              className="filter-btn"
              type="button"
              aria-pressed={filter === item.id}
              onClick={() => setFilter(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <p className="timeline-count" aria-live="polite">
          <CalendarDays size={15} aria-hidden="true" />
          {ready ? `${visible.length} capsule${visible.length > 1 ? "s" : ""}` : "Chargement…"}
        </p>
      </div>

      {!ready ? (
        <div className="timeline-loading" aria-busy="true">
          <div className="skeleton" />
          <div className="skeleton" />
          <div className="skeleton" />
        </div>
      ) : visible.length === 0 ? (
        <div className="empty-state window">
          <div className="window-bar">
            <span className="window-dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span className="window-title">Timeline — aucune entrée</span>
          </div>
          <div className="window-body empty-state-body">
            <span className="empty-icon" aria-hidden="true">
              <CalendarDays size={30} />
            </span>
            <h2>Aucune capsule dans cette vue.</h2>
            <p className="hint">
              {capsules.length === 0
                ? "Votre voûte est vide. Restaurez les exemples ou scellez votre première capsule."
                : "Essayez un autre filtre, ou créez une nouvelle capsule."}
            </p>
            <div className="empty-actions">
              {capsules.length === 0 && (
                <button
                  className="btn btn-ghost"
                  type="button"
                  onClick={() => seedCapsules().forEach((capsule) => addCapsule(capsule))}
                >
                  <RotateCcw size={16} />
                  Restaurer les exemples
                </button>
              )}
              <Link className="btn btn-gold" href="/creer">
                <Plus size={16} />
                Sceller une capsule
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <ol className="timeline">
          {visible.map((capsule) => {
            const year = yearOf(capsule.openAt);
            const showYear = year !== lastYear;
            lastYear = year;
            const open = isOpen(capsule);
            const parts = dateParts(capsule.openAt);

            return (
              <li key={capsule.id} className="timeline-item">
                <span className="spine" aria-hidden="true">
                  <i />
                </span>
                <div className="timeline-content">
                  {showYear && <p className="year-mark">{year}</p>}
                  <Link href={`/capsule/${capsule.id}`} className="timeline-card">
                    <span className="timeline-date" aria-hidden="true">
                      <b>{parts.day}</b>
                      <span>{parts.month}</span>
                      <small>{parts.year}</small>
                    </span>

                    <span className="timeline-main">
                      <span className="timeline-badges">
                        <span className={open ? "status status-open" : "status status-sealed"}>
                          {open ? <Eye size={12} /> : <Lock size={12} />}
                          {open ? "Ouverte" : "Scellée"}
                        </span>
                        {capsule.isPublic && (
                          <span className="status status-public">
                            <Globe2 size={11} />
                            Publique
                          </span>
                        )}
                        {capsule.nostalgia && (
                          <span className="status status-nostalgia">
                            <Sparkles size={11} />
                            Nostalgie
                          </span>
                        )}
                      </span>
                      <span className="timeline-title">{capsule.title}</span>
                      <span className="timeline-meta">
                        Pour {capsule.recipient} · {open ? "Contenu lisible" : mediaSummary(capsule.media)}
                      </span>
                    </span>

                    <span className="timeline-open" aria-hidden="true">
                      <ArrowUpRight size={18} />
                    </span>
                  </Link>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
