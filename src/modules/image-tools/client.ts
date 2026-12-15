import type { FileKind, UploadPolicy } from "@/lib/security/uploads";

export const IMAGE_INPUT_POLICY: UploadPolicy = {
  maxBytes: 25 * 1024 * 1024,
  allowed: ["png", "jpg", "webp", "gif"] as FileKind[],
};

export type ImageOutputMime = "image/png" | "image/jpeg" | "image/webp";

export interface ConvertImageOptions {
  mime: ImageOutputMime;
  /** 0 to 1. Ignored for PNG. */
  quality?: number;
  width?: number;
  height?: number;
}

export interface ConvertedImage {
  blob: Blob;
  width: number;
  height: number;
}

export const MAX_OUTPUT_DIMENSION = 10_000;

/** Reads the natural pixel size of an image file without keeping it in memory. */
export async function readImageDimensions(file: File): Promise<{ width: number; height: number }> {
  try {
    const bitmap = await createImageBitmap(file);
    try {
      return { width: bitmap.width, height: bitmap.height };
    } finally {
      bitmap.close();
    }
  } catch {
    throw new Error("Could not read this image. The file may be damaged or in an unsupported format.");
  }
}

/** Compresses, resizes or converts an image using the browser canvas. */
export async function convertImageFile(file: File, options: ConvertImageOptions): Promise<ConvertedImage> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("Could not read this image. The file may be damaged or in an unsupported format.");
  }
  try {
    const width = Math.round(options.width ?? bitmap.width);
    const height = Math.round(options.height ?? bitmap.height);
    if (!Number.isFinite(width) || !Number.isFinite(height) || width < 1 || height < 1) {
      throw new Error("Width and height must be at least 1 pixel.");
    }
    if (width > MAX_OUTPUT_DIMENSION || height > MAX_OUTPUT_DIMENSION) {
      throw new Error(`Output is too large. The maximum is ${MAX_OUTPUT_DIMENSION} × ${MAX_OUTPUT_DIMENSION} pixels.`);
    }
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Your browser cannot process images with canvas.");
    if (options.mime === "image/jpeg") {
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, width, height);
    }
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    context.drawImage(bitmap, 0, 0, width, height);

    const quality = options.mime === "image/png" ? undefined : Math.min(1, Math.max(0.05, options.quality ?? 0.85));
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (result) => (result ? resolve(result) : reject(new Error("Image conversion failed in this browser."))),
        options.mime,
        quality,
      );
    });
    return { blob, width, height };
  } finally {
    bitmap.close();
  }
}

export function replaceExtension(filename: string, extension: string): string {
  const base = filename.replace(/\.[^.]+$/, "");
  return `${base || "image"}.${extension}`;
}
