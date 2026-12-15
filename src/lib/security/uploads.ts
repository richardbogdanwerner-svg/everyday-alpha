export type FileKind = "pdf" | "png" | "jpg" | "gif" | "webp" | "unknown";

export interface UploadPolicy {
  maxBytes: number;
  allowed: FileKind[];
}

export interface FileLike {
  name: string;
  type: string;
  size: number;
}

export type UploadValidation =
  | { ok: true; kind: FileKind; safeName: string }
  | { ok: false; error: string };

export function detectFileSignature(bytes: Uint8Array): FileKind {
  const startsWith = (sig: number[], offset = 0) =>
    bytes.length >= offset + sig.length && sig.every((b, i) => bytes[offset + i] === b);

  if (startsWith([0x25, 0x50, 0x44, 0x46, 0x2d])) return "pdf"; // %PDF-
  if (startsWith([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "png";
  if (startsWith([0xff, 0xd8, 0xff])) return "jpg";
  if (startsWith([0x47, 0x49, 0x46, 0x38])) return "gif"; // GIF8
  if (startsWith([0x52, 0x49, 0x46, 0x46]) && startsWith([0x57, 0x45, 0x42, 0x50], 8)) return "webp";
  return "unknown";
}

/**
 * Removes path components and control characters from a user file name.
 * Output is safe to display and to use as a download name, never as a
 * server-side storage path.
 */
export function sanitizeFilename(name: string): string {
  const base = name.split(/[\\/]/).pop() ?? "file";
  const cleaned = base
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .replace(/[<>:"|?*]/g, "_")
    .replace(/^\.+/, "")
    .trim();
  const safe = cleaned.length > 0 ? cleaned : "file";
  if (safe.length <= 120) return safe;
  const dot = safe.lastIndexOf(".");
  if (dot > 0 && safe.length - dot <= 12) {
    return safe.slice(0, 120 - (safe.length - dot)) + safe.slice(dot);
  }
  return safe.slice(0, 120);
}

export function validateUploadFile(file: FileLike, policy: UploadPolicy): UploadValidation {
  const safeName = sanitizeFilename(file.name || "file");
  if (!Number.isFinite(file.size) || file.size <= 0) {
    return { ok: false, error: "The file is empty." };
  }
  if (file.size > policy.maxBytes) {
    const mb = Math.round((policy.maxBytes / (1024 * 1024)) * 10) / 10;
    return { ok: false, error: `The file is larger than the ${mb} MB limit.` };
  }
  const ext = safeName.toLowerCase().split(".").pop() ?? "";
  const kindByExt: Record<string, FileKind> = {
    pdf: "pdf",
    png: "png",
    jpg: "jpg",
    jpeg: "jpg",
    gif: "gif",
    webp: "webp",
  };
  const kind = kindByExt[ext] ?? "unknown";
  if (kind === "unknown" || !policy.allowed.includes(kind)) {
    const allowed = policy.allowed.map((k) => k.toUpperCase()).join(", ");
    return { ok: false, error: `Unsupported file type. Allowed types: ${allowed}.` };
  }
  return { ok: true, kind, safeName };
}

/**
 * Validates a file in the browser: checks the extension, size, then reads
 * the first bytes to confirm the real file signature matches the extension.
 */
export async function validateUploadInBrowser(file: File, policy: UploadPolicy): Promise<UploadValidation> {
  const basic = validateUploadFile(file, policy);
  if (!basic.ok) return basic;
  const head = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  const realKind = detectFileSignature(head);
  if (realKind !== basic.kind) {
    return { ok: false, error: "The file content does not match its extension. The file was rejected." };
  }
  return basic;
}

export function formatBytes(bytes: number, decimals = 1): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "—";
  if (bytes === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const value = bytes / Math.pow(1024, i);
  return `${value.toFixed(i === 0 ? 0 : decimals)} ${units[i]}`;
}
