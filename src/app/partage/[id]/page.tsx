"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, KeyRound, LockKeyhole, MailOpen } from "lucide-react";
import { CapsuleBody } from "@/components/capsule-body";
import { useCapsules } from "@/components/providers";
import { decodeShare } from "@/lib/share";
import type { Capsule } from "@/lib/types";

export default function SharePage() {
  const params = useParams<{ id: string }>();
  const { ready, capsules } = useCapsules();
  const [remote, setRemote] = useState<Capsule | null>(null);
  const [hashRead, setHashRead] = useState(false);
  const local = capsules.find((item) => item.id === params.id);

  useEffect(() => {
    const payload = window.location.hash.replace(/^#/, "");
    setRemote(payload ? decodeShare(payload, params.id) : null);
    setHashRead(true);
  }, [params.id]);

  if (!ready || !hashRead) {
    return (
      <section className="page capsule-page" aria-busy="true">
        <div className="skeleton" style={{ height: "2rem", width: "40%" }} />
        <div className="skeleton" style={{ height: "18rem", marginTop: "1.5rem" }} />
      </section>
    );
  }

  if (local && !local.isPublic) {
    return (
      <section className="page capsule-page">
        <div className="empty-state window">
          <div className="window-bar">
            <span className="window-dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span className="window-title">Partage — capsule privée</span>
          </div>
          <div className="window-body empty-state-body">
            <span className="empty-icon" aria-hidden="true">
              <LockKeyhole size={30} />
            </span>
            <h1 className="compact">Cette capsule ne se partage pas.</h1>
            <p className="hint">Elle reste lisible seulement depuis l&apos;observatoire de cet appareil.</p>
            <div className="empty-actions">
              <Link className="btn btn-gold" href={`/capsule/${local.id}`}>
                <ArrowLeft size={16} />
                Ouvrir ici
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const capsule = local?.isPublic ? local : remote;
  if (!capsule) {
    return (
      <section className="page capsule-page">
        <div className="empty-state window">
          <div className="window-bar">
            <span className="window-dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span className="window-title">Partage — lien incomplet</span>
          </div>
          <div className="window-body empty-state-body">
            <span className="empty-icon" aria-hidden="true">
              <KeyRound size={30} />
            </span>
            <h1 className="compact">Impossible de reconstituer cette capsule.</h1>
            <p className="hint">
              Le lien public doit contenir la lettre. S&apos;il a été coupé, demandez-le à nouveau à
              l&apos;expéditeur.
            </p>
            <div className="empty-actions">
              <Link className="btn btn-ghost" href="/">
                <MailOpen size={16} />
                Revenir à l&apos;observatoire
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return <CapsuleBody capsule={capsule} shared filesStayLocal={!local} />;
}
