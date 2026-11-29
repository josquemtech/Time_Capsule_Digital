export type MediaKind = "image" | "video" | "audio" | "text";

export interface CapsuleMedia {
  id: string;
  kind: MediaKind;
  name: string;
  text?: string;
  mime?: string;
  dataUrl?: string;
  stored?: boolean;
}

export interface Capsule {
  id: string;
  title: string;
  message: string;
  recipient: string;
  openAt: string;
  createdAt: string;
  isPublic: boolean;
  nostalgia: boolean;
  media: CapsuleMedia[];
  notified: boolean;
  shareHasLocalMedia?: boolean;
}

export interface Notice {
  id: string;
  capsuleId: string;
  title: string;
  at: number;
  read: boolean;
}

export type ThemeMode = "auto" | "light" | "dark";

export function isCapsule(value: unknown): value is Capsule {
  if (!value || typeof value !== "object") return false;
  const v = value as Partial<Capsule>;
  return (
    typeof v.id === "string" &&
    typeof v.title === "string" &&
    typeof v.message === "string" &&
    typeof v.recipient === "string" &&
    typeof v.openAt === "string" &&
    typeof v.createdAt === "string" &&
    typeof v.isPublic === "boolean" &&
    typeof v.nostalgia === "boolean" &&
    typeof v.notified === "boolean" &&
    Array.isArray(v.media)
  );
}
