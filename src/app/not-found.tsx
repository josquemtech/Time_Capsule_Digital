import Link from "next/link";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <section className="page capsule-page">
      <div className="empty-state window">
        <div className="window-bar">
          <span className="window-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className="window-title">Tempora — page introuvable</span>
        </div>
        <div className="window-body empty-state-body">
          <span className="empty-icon" aria-hidden="true">
            <Compass size={30} />
          </span>
          <p className="eyebrow">404</p>
          <h1 className="compact">Cette page s&apos;est perdue dans le temps.</h1>
          <p className="hint">Le lien est peut-être incomplet, ou la page a été déplacée.</p>
          <Link className="btn btn-gold" href="/">
            <Compass size={16} />
            Retour à l&apos;observatoire
          </Link>
        </div>
      </div>
    </section>
  );
}
