import { isCapsule, type Capsule } from "./types";

const KEY = "tempora.capsules.v1";
const SEEDED = "tempora.seeded.v1";
const THEME = "tempora.theme";
const NOSTALGIA = "tempora.nostalgia";

export function loadCapsuleState(): { capsules: Capsule[]; seeded: boolean; ok: boolean } {
  if (typeof window === "undefined") return { capsules: [], seeded: false, ok: true };
  const seeded = localStorage.getItem(SEEDED) === "1";
  const raw = localStorage.getItem(KEY);
  if (!raw) return { capsules: [], seeded, ok: true };
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return { capsules: [], seeded, ok: false };
    return { capsules: parsed.filter(isCapsule), seeded, ok: true };
  } catch {
    return { capsules: [], seeded, ok: false };
  }
}

export function saveCapsules(capsules: Capsule[]) {
  localStorage.setItem(KEY, JSON.stringify(capsules));
  localStorage.setItem(SEEDED, "1");
}

export function readThemeMode() {
  const value = localStorage.getItem(THEME);
  return value === "light" || value === "dark" || value === "auto" ? value : "auto";
}

export function writeThemeMode(mode: "auto" | "light" | "dark") {
  localStorage.setItem(THEME, mode);
}

export function readNostalgia() {
  return localStorage.getItem(NOSTALGIA) === "1";
}

export function writeNostalgia(on: boolean) {
  localStorage.setItem(NOSTALGIA, on ? "1" : "0");
}

const DB = "tempora";
const STORE = "media";

function openDb() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DB, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE)) {
        request.result.createObjectStore(STORE);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function putBlob(id: string, blob: Blob) {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).put(blob, id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}

export async function getBlob(id: string) {
  const db = await openDb();
  const blob = await new Promise<Blob | null>((resolve, reject) => {
    const tx = db.transaction(STORE, "readonly");
    const request = tx.objectStore(STORE).get(id);
    request.onsuccess = () => resolve((request.result as Blob | undefined) ?? null);
    request.onerror = () => reject(request.error);
  });
  db.close();
  return blob;
}

export async function deleteBlob(id: string) {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}

export async function compressImage(file: File) {
  if (file.type === "image/gif" || file.type === "image/svg+xml") return file;
  const bitmap = await createImageBitmap(file);
  const max = 1600;
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) {
    bitmap.close();
    return file;
  }
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.82));
  return blob ?? file;
}
