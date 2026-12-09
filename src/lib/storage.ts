import "server-only";
import { randomBytes } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

// Files are stored on local disk under UPLOAD_DIR and served by /files/[...key].
// For hosting without a persistent disk, swap these three functions for an
// S3-compatible bucket (see README).
const root = path.resolve(/*turbopackIgnore: true*/ process.env.UPLOAD_DIR || "./uploads");

export const IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp", "image/svg+xml", "image/gif"];
export const DOCUMENT_TYPES = ["application/pdf", "application/zip", ...IMAGE_TYPES];

export const MIME_BY_EXT: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".gif": "image/gif",
  ".pdf": "application/pdf",
  ".zip": "application/zip",
};

function safeName(name: string) {
  const ext = path.extname(name).toLowerCase().replace(/[^.a-z0-9]/g, "");
  const base = path
    .basename(name, path.extname(name))
    .normalize("NFKD")
    .replace(/[^a-zA-Z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return `${base || "file"}${ext}`;
}

function resolveKey(key: string) {
  const full = path.resolve(/*turbopackIgnore: true*/ root, key);
  if (!full.startsWith(root + path.sep)) throw new Error("Invalid file key");
  return full;
}

export async function saveFile(folder: string, file: File, allowed: string[]) {
  const ext = path.extname(file.name).toLowerCase();
  const type = file.type || MIME_BY_EXT[ext] || "";
  if (!allowed.includes(type)) {
    throw new Error(`File type not allowed: ${type || ext || "unknown"}`);
  }
  const key = `${folder}/${Date.now()}-${randomBytes(4).toString("hex")}-${safeName(file.name)}`;
  const full = resolveKey(key);
  await mkdir(/*turbopackIgnore: true*/ path.dirname(full), { recursive: true });
  await writeFile(/*turbopackIgnore: true*/ full, Buffer.from(await file.arrayBuffer()));
  return { key, size: file.size, type, name: file.name };
}

export async function saveBuffer(folder: string, name: string, data: Buffer) {
  const key = `${folder}/${safeName(name)}`;
  const full = resolveKey(key);
  await mkdir(/*turbopackIgnore: true*/ path.dirname(full), { recursive: true });
  await writeFile(/*turbopackIgnore: true*/ full, data);
  return key;
}

export async function readStoredFile(key: string) {
  return readFile(/*turbopackIgnore: true*/ resolveKey(key));
}

export async function deleteFile(key: string | null | undefined) {
  if (!key) return;
  try {
    await unlink(/*turbopackIgnore: true*/ resolveKey(key));
  } catch {
    // already gone
  }
}

