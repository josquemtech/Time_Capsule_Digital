"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { CapsuleBody } from "@/components/capsule-body";
import { useCapsules } from "@/components/providers";

export default function CapsulePage() {
  const params = useParams<{ id: string }>();
  const { ready, capsules } = useCapsules();
  const capsule = capsules.find((item) => item.id === params.id);

  if (!ready) {
    return (
      <section className="page" aria-busy="true">
        <div className="skeleton" />
        <div className="skeleton" />
      </section>
    );
  }

  if (!capsule) {
    return (
      <section className="page">
        <p className="eyebrow">Introuvable</p>
        <h1 className="compact">Cette capsule n&apos;est pas sur cet appareil.</h1>
        <Link className="btn btn-gold" href="/timeline" style={{ marginTop: "1rem" }}>
          Retour à la timeline
        </Link>
      </section>
    );
  }

  return <CapsuleBody capsule={capsule} />;
}
