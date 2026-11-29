export function isOpen(capsule: { openAt: string }, now = Date.now()) {
  const time = new Date(capsule.openAt).getTime();
  return Number.isFinite(time) && time <= now;
}

export function formatWhen(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Date inconnue";
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(date);
}

export function formatDay(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Date inconnue";
  return new Intl.DateTimeFormat("fr-FR", { dateStyle: "long" }).format(date);
}

export function toLocalInput(date: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function defaultOpenInput() {
  const date = new Date();
  date.setFullYear(date.getFullYear() + 1);
  date.setMinutes(0, 0, 0);
  date.setHours(18);
  return toLocalInput(date);
}

export function yearOf(iso: string) {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? "—" : String(date.getFullYear());
}

export function dateParts(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return { day: "—", month: "—", year: "—", full: "Date inconnue" };
  }
  return {
    day: new Intl.DateTimeFormat("fr-FR", { day: "2-digit" }).format(date),
    month: new Intl.DateTimeFormat("fr-FR", { month: "short" }).format(date).replace(".", ""),
    year: String(date.getFullYear()),
    full: formatWhen(iso),
  };
}

export function splitDuration(targetIso: string, now: number) {
  const diff = Math.max(0, new Date(targetIso).getTime() - now);
  const total = Math.floor(diff / 1000);
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
    done: diff <= 0,
  };
}

export function durationLabel(targetIso: string, now: number) {
  const parts = splitDuration(targetIso, now);
  if (parts.done) return "La capsule est ouverte";
  return `${parts.days} jours, ${parts.hours} heures, ${parts.minutes} minutes et ${parts.seconds} secondes`;
}

export function mediaSummary(media: { kind: string }[]) {
  const labels: Record<string, [string, string]> = {
    image: ["photo", "photos"],
    video: ["vidéo", "vidéos"],
    audio: ["musique", "musiques"],
    text: ["texte", "textes"],
  };
  const counts = new Map<string, number>();
  media.forEach((item) => counts.set(item.kind, (counts.get(item.kind) ?? 0) + 1));
  const parts = [...counts.entries()].map(([kind, count]) => {
    const pair = labels[kind] ?? ["fichier", "fichiers"];
    return `${count} ${count > 1 ? pair[1] : pair[0]}`;
  });
  return parts.join(" · ") || "Lettre seule";
}

export function excerpt(text: string, max = 160) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).trim()}…`;
}

export function formatBytes(size: number) {
  if (size < 1024) return `${size} o`;
  if (size < 1024 * 1024) return `${Math.round(size / 1024)} Ko`;
  return `${(size / (1024 * 1024)).toFixed(1)} Mo`;
}
