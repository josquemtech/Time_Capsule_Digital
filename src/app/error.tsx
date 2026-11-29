"use client";

import { RefreshCcw, TriangleAlert } from "lucide-react";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="page capsule-page">
      <div className="empty-state window">
        <div className="window-bar">
          <span className="window-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className="window-title">Tempora — incident</span>
        </div>
        <div className="window-body empty-state-body">
          <span className="empty-icon empty-icon-danger" aria-hidden="true">
            <TriangleAlert size={30} />
          </span>
          <p className="eyebrow">Incident</p>
          <h1 className="compact">Le temps a achoppé.</h1>
          <p className="hint">L&apos;observatoire n&apos;a pas pu afficher cette page.</p>
          <button className="btn btn-gold" type="button" onClick={reset}>
            <RefreshCcw size={16} />
            Réessayer
          </button>
        </div>
      </div>
    </section>
  );
}
