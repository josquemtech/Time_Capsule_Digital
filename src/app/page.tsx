"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  Compass,
  Flame,
  History,
  KeyRound,
  Lock,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { CapsuleCard } from "@/components/capsule-card";
import { Countdown } from "@/components/countdown";
import { useCapsules } from "@/components/providers";
import { excerpt, isOpen, mediaSummary } from "@/lib/time";

export default function HomePage() {
  const { ready, capsules } = useCapsules();
  const opened = capsules
    .filter((capsule) => isOpen(capsule))
    .sort((a, b) => +new Date(b.openAt) - +new Date(a.openAt));
  const upcoming = capsules
    .filter((capsule) => !isOpen(capsule))
    .sort((a, b) => +new Date(a.openAt) - +new Date(b.openAt));
  const next = upcoming[0];
  const memory = opened[0];

  return (
    <div className="page">
      <section className="hero">
        <div className="hero-copy">
          <p className="hero-badge">
            <span className="live-dot" aria-hidden="true" />
            Observatoire temporel · privé par défaut
          </p>

          <h1 className="hero-title">
            Confiez au temps
            <span className="hero-title-accent"> ce que vous n&apos;osez pas encore relire.</span>
          </h1>

          <p className="lead">
            Photos, confessions, voix intimes et musiques précieuses restent scellées dans du verre
            numérique jusqu&apos;à la date choisie. Ensuite, la capsule s&apos;illumine et révèle son secret.
          </p>

          <div className="hero-actions">
            <Link className="btn btn-gold" href="/creer">
              <span>Sceller une capsule</span>
              <ArrowUpRight size={18} />
            </Link>
            <Link className="btn btn-ghost" href="/timeline">
              <History size={17} />
              <span>Explorer la timeline</span>
            </Link>
          </div>

          <div className="hero-trust">
            <span className="trust-item">
              <ShieldCheck size={16} className="trust-icon trust-icon-green" />
              Stockage local, aucun serveur
            </span>
            <span className="trust-item">
              <Lock size={16} className="trust-icon trust-icon-gold" />
              Sceau inviolable avant terme
            </span>
          </div>
        </div>

        <aside className="stage-card window" aria-label="Prochaine ouverture">
          <div className="window-bar">
            <span className="window-dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span className="window-title">Vault — prochaine ouverture</span>
          </div>

          <div className="window-body">
            {!ready ? (
              <div aria-busy="true" className="stage-loading">
                <div className="skeleton" style={{ width: "70%", height: "2rem" }} />
                <div className="skeleton" style={{ width: "45%" }} />
                <div className="skeleton" style={{ width: "100%", height: "8rem" }} />
              </div>
            ) : next ? (
              <>
                <div className="stage-header">
                  <span className="live-pill">
                    <span className="live-dot" aria-hidden="true" />
                    Prochaine ouverture
                  </span>
                  <span className="stage-for">Pour {next.recipient}</span>
                </div>

                <h2 className="stage-title">
                  <Link href={`/capsule/${next.id}`}>{next.title}</Link>
                </h2>

                <p className="stage-message">
                  <Lock size={14} aria-hidden="true" />
                  Une lettre encore scellée · {mediaSummary(next.media)}
                </p>

                <div className="stage-countdown-container">
                  <Countdown target={next.openAt} created={next.createdAt} />
                </div>

                <div className="stage-footer">
                  <Link href={`/capsule/${next.id}`} className="stage-link">
                    <span>Examiner le sceau</span>
                    <ArrowUpRight size={16} />
                  </Link>
                </div>
              </>
            ) : (
              <div className="stage-empty">
                <span className="stage-empty-icon">
                  <Compass size={36} />
                </span>
                <p className="kicker">Aucune capsule scellée</p>
                <h2>Toutes les mémoires sont délivrées.</h2>
                <p className="hint">Déposez dès maintenant un message pour votre futur vous.</p>
                <Link className="btn btn-gold" href="/creer">
                  Sceller une nouvelle capsule
                </Link>
              </div>
            )}
          </div>
        </aside>
      </section>

      <section className="section" aria-labelledby="compte-title">
        <div className="section-head">
          <p className="eyebrow">Statistiques de l&apos;observatoire</p>
          <h2 id="compte-title">L&apos;état de vos mémoires</h2>
        </div>

        <div className="stats">
          <div className="stat">
            <span className="stat-icon-wrap stat-icon-gold" aria-hidden="true">
              <Lock size={22} />
            </span>
            <div>
              <b>{ready ? upcoming.length : "–"}</b>
              <span>Capsules scellées en attente</span>
            </div>
          </div>

          <div className="stat">
            <span className="stat-icon-wrap stat-icon-emerald" aria-hidden="true">
              <KeyRound size={22} />
            </span>
            <div>
              <b>{ready ? opened.length : "–"}</b>
              <span>Capsules ouvertes &amp; lisibles</span>
            </div>
          </div>

          <div className="stat">
            <span className="stat-icon-wrap stat-icon-cyan" aria-hidden="true">
              <Sparkles size={22} />
            </span>
            <div>
              <b>{ready ? capsules.filter((capsule) => capsule.isPublic).length : "–"}</b>
              <span>Capsules prêtes au partage</span>
            </div>
          </div>
        </div>
      </section>

      {memory && (
        <section className="section">
          <figure className="pull">
            <figcaption className="pull-badge">
              <Flame size={14} aria-hidden="true" />
              Fragment extrait du passé
            </figcaption>
            <blockquote>&ldquo;{excerpt(memory.message, 300)}&rdquo;</blockquote>
            <p className="pull-source">
              Délivré pour <strong>{memory.recipient}</strong> dans la capsule{" "}
              <Link href={`/capsule/${memory.id}`}>« {memory.title} »</Link>
            </p>
          </figure>
        </section>
      )}

      <section className="section" aria-labelledby="rituel-title">
        <div className="section-head">
          <p className="eyebrow">Protocole temporel</p>
          <h2 id="rituel-title">Le rituel en trois actes</h2>
        </div>

        <div className="steps">
          <article className="step">
            <span className="step-num">01</span>
            <b>Déposer</b>
            <p className="hint">
              Glissez une photo oubliée, un enregistrement audio, une vidéo intime ou écrivez une lettre
              sans filtre.
            </p>
          </article>

          <article className="step">
            <span className="step-num">02</span>
            <b>Programmer</b>
            <p className="hint">
              Fixez la date précise d&apos;ouverture : dans un mois, l&apos;année prochaine ou pour un
              anniversaire marquant.
            </p>
          </article>

          <article className="step">
            <span className="step-num">03</span>
            <b>Oublier</b>
            <p className="hint">
              Le sceau se verrouille. Le contenu devient inaccessible jusqu&apos;à l&apos;alerte
              d&apos;ouverture.
            </p>
          </article>
        </div>
      </section>

      {ready && capsules.length > 0 && (
        <section className="section" aria-labelledby="recent-title">
          <div className="section-head section-head-row">
            <div>
              <p className="eyebrow">Exploration</p>
              <h2 id="recent-title">Capsules de votre voûte</h2>
            </div>
            <Link href="/timeline" className="btn btn-ghost btn-small">
              <span>Voir toute la timeline</span>
              <ArrowUpRight size={14} />
            </Link>
          </div>

          <div className="reel">
            {capsules
              .slice()
              .sort((a, b) => +new Date(a.openAt) - +new Date(b.openAt))
              .map((capsule) => (
                <CapsuleCard key={capsule.id} capsule={capsule} />
              ))}
          </div>
        </section>
      )}
    </div>
  );
}
