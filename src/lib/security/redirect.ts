/**
 * Allows only same-site relative paths for post-login redirects.
 * Blocks absolute URLs, protocol-relative URLs and backslash tricks.
 */
export function sanitizeNextPath(value: unknown, fallback = "/dashboard"): string {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  if (trimmed === "" || trimmed.length > 512) return fallback;
  if (!trimmed.startsWith("/")) return fallback;
  if (trimmed.startsWith("//") || trimmed.startsWith("/\\")) return fallback;
  if (/[\u0000-\u001f\u007f]/.test(trimmed)) return fallback;
  if (/^\/+(?:[a-z][a-z0-9+.-]*:)?\/\//i.test(trimmed)) return fallback;
  return trimmed;
}
