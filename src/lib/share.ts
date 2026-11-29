import type { Capsule, CapsuleMedia } from "./types";

const LIMIT = 48_000;

export function encodeShare(capsule: Capsule) {
  const slim = {
    t: capsule.title,
    m: capsule.message,
    r: capsule.recipient,
    o: capsule.openAt,
    c: capsule.createdAt,
    n: capsule.nostalgia,
    f: capsule.media.some((item) => item.kind !== "text"),
    media: capsule.media
      .filter((item) => item.kind === "text" && item.text)
      .map((item) => ({ k: "text" as const, n: item.name, t: item.text ?? "" })),
  };
  const bytes = new TextEncoder().encode(JSON.stringify(slim));
  let binary = "";
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  const payload = btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  if (payload.length > LIMIT) return null;
  return payload;
}

export function decodeShare(payload: string, id: string): Capsule | null {
  try {
    const padded = payload.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((payload.length + 3) % 4);
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const parsed = JSON.parse(new TextDecoder().decode(bytes)) as {
      t?: string;
      m?: string;
      r?: string;
      o?: string;
      c?: string;
      n?: boolean;
      f?: boolean;
      media?: { n?: string; t?: string }[];
    };
    if (!parsed.t || !parsed.m || !parsed.o || !parsed.c) return null;
    const media: CapsuleMedia[] = (parsed.media ?? [])
      .filter((item) => item.t)
      .map((item, index) => ({
        id: `${id}-share-${index}`,
        kind: "text",
        name: item.n || "Note",
        text: item.t,
      }));
    return {
      id,
      title: parsed.t,
      message: parsed.m,
      recipient: parsed.r || "Destinataire",
      openAt: parsed.o,
      createdAt: parsed.c,
      isPublic: true,
      nostalgia: Boolean(parsed.n),
      media,
      notified: true,
      shareHasLocalMedia: Boolean(parsed.f),
    };
  } catch {
    return null;
  }
}
