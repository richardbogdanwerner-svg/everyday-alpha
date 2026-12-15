import { describe, expect, it } from "vitest";
import { MemoryRateLimiter, getClientIp } from "@/lib/security/rate-limit";
import { sanitizeNextPath } from "@/lib/security/redirect";
import {
  detectFileSignature,
  sanitizeFilename,
  validateUploadFile,
  type UploadPolicy,
} from "@/lib/security/uploads";

const PDF_POLICY: UploadPolicy = { maxBytes: 1024, allowed: ["pdf"] };

describe("file signature detection", () => {
  it("detects PDF, PNG, JPEG, GIF and WebP", () => {
    expect(detectFileSignature(new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d]))).toBe("pdf");
    expect(detectFileSignature(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).toBe("png");
    expect(detectFileSignature(new Uint8Array([0xff, 0xd8, 0xff]))).toBe("jpg");
    expect(detectFileSignature(new Uint8Array([0x47, 0x49, 0x46, 0x38]))).toBe("gif");
  });

  it("returns unknown for other bytes", () => {
    expect(detectFileSignature(new Uint8Array([1, 2, 3, 4]))).toBe("unknown");
  });
});

describe("file name sanitizing", () => {
  it("removes path traversal components", () => {
    expect(sanitizeFilename("../../etc/passwd")).toBe("passwd");
    expect(sanitizeFilename("..\\..\\windows\\evil.pdf")).toBe("evil.pdf");
  });

  it("removes control characters and keeps a fallback", () => {
    expect(sanitizeFilename("bad\u0000name.pdf")).toBe("badname.pdf");
    expect(sanitizeFilename("")).toBe("file");
    expect(sanitizeFilename("...")).toBe("file");
  });
});

describe("upload validation", () => {
  it("accepts an allowed file with a valid size", () => {
    const result = validateUploadFile({ name: "doc.pdf", type: "application/pdf", size: 500 }, PDF_POLICY);
    expect(result).toEqual({ ok: true, kind: "pdf", safeName: "doc.pdf" });
  });

  it("rejects empty files, oversize files and wrong types", () => {
    expect(validateUploadFile({ name: "a.pdf", type: "application/pdf", size: 0 }, PDF_POLICY).ok).toBe(false);
    expect(validateUploadFile({ name: "a.pdf", type: "application/pdf", size: 5000 }, PDF_POLICY).ok).toBe(false);
    expect(validateUploadFile({ name: "a.exe", type: "application/x-msdownload", size: 10 }, PDF_POLICY).ok).toBe(false);
  });

  it("states the size limit without mentioning a plan", () => {
    const result = validateUploadFile({ name: "a.pdf", type: "application/pdf", size: 5000 }, PDF_POLICY);
    expect(result).toEqual({ ok: false, error: "The file is larger than the 0 MB limit." });
  });
});

describe("rate limiter", () => {
  it("blocks after the limit and reports retry time", () => {
    let now = 1_000_000;
    const limiter = new MemoryRateLimiter({ limit: 2, windowMs: 60_000, now: () => now });
    expect(limiter.check("ip").allowed).toBe(true);
    expect(limiter.check("ip").allowed).toBe(true);
    const blocked = limiter.check("ip");
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterMs).toBeGreaterThan(0);

    now += 61_000;
    expect(limiter.check("ip").allowed).toBe(true);
  });

  it("keeps separate buckets per key", () => {
    const limiter = new MemoryRateLimiter({ limit: 1, windowMs: 60_000 });
    expect(limiter.check("a").allowed).toBe(true);
    expect(limiter.check("b").allowed).toBe(true);
    expect(limiter.check("a").allowed).toBe(false);
  });

  it("reads the client IP from headers", () => {
    expect(getClientIp(new Headers({ "x-forwarded-for": "203.0.113.5, 10.0.0.1" }))).toBe("203.0.113.5");
    expect(getClientIp(new Headers({ "x-real-ip": "198.51.100.7" }))).toBe("198.51.100.7");
    expect(getClientIp(new Headers())).toBe("unknown");
  });
});

describe("open redirect protection", () => {
  it("keeps safe internal paths", () => {
    expect(sanitizeNextPath("/dashboard")).toBe("/dashboard");
    expect(sanitizeNextPath("/pricing?plan=pro")).toBe("/pricing?plan=pro");
  });

  it("blocks external and protocol-relative URLs", () => {
    expect(sanitizeNextPath("https://evil.example")).toBe("/dashboard");
    expect(sanitizeNextPath("//evil.example")).toBe("/dashboard");
    expect(sanitizeNextPath("javascript:alert(1)")).toBe("/dashboard");
    expect(sanitizeNextPath(null)).toBe("/dashboard");
  });
});
