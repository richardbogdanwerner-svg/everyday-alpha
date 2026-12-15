import { PDFDocument } from "pdf-lib";
import { detectFileSignature, formatBytes, validateUploadInBrowser } from "@/lib/security/uploads";

/** Total memory guard, so a big batch cannot freeze the browser tab. */
export const MAX_TOTAL_FILE_BYTES = 200 * 1024 * 1024;

/** Turns a PDF read failure into a short, plain message for the user. */
export function describePdfReadError(fileName: string, error: unknown): string {
  const text = error instanceof Error ? `${error.name} ${error.message}` : String(error);
  if (/encrypt/i.test(text)) {
    return `${fileName}: this PDF is password protected. Remove the password, then try again.`;
  }
  return `${fileName}: could not read this PDF. The file may be damaged.`;
}

/** Returns an error message when the files together are too large, else null. */
export function checkTotalSize(files: Array<{ size: number }>, limit = MAX_TOTAL_FILE_BYTES): string | null {
  const total = files.reduce((sum, file) => sum + file.size, 0);
  if (total <= limit) return null;
  return `The selected files total ${formatBytes(total)}. The limit is ${formatBytes(limit)} for one batch. Remove some files and try again.`;
}

export const PDF_UPLOAD_POLICY = {
  maxBytes: 25 * 1024 * 1024,
  allowed: ["pdf"] as ("pdf" | "png" | "jpg" | "gif" | "webp" | "unknown")[],
};

export const IMAGE_UPLOAD_POLICY = {
  maxBytes: 25 * 1024 * 1024,
  allowed: ["png", "jpg"] as ("pdf" | "png" | "jpg" | "gif" | "webp" | "unknown")[],
};

/** Merges PDF files in the given order. Runs fully in the browser. */
export async function mergePdfs(files: File[]): Promise<Uint8Array> {
  if (files.length < 2) throw new Error("Select at least two PDF files to merge.");
  if (files.length > 50) throw new Error("You can merge up to 50 PDF files at once.");
  const tooLarge = checkTotalSize(files);
  if (tooLarge) throw new Error(tooLarge);

  const output = await PDFDocument.create();
  for (const file of files) {
    const validation = await validateUploadInBrowser(file, PDF_UPLOAD_POLICY);
    if (!validation.ok) throw new Error(`${file.name}: ${validation.error}`);
    try {
      const source = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: false });
      const pages = await output.copyPages(source, source.getPageIndices());
      for (const page of pages) output.addPage(page);
    } catch (error) {
      throw new Error(describePdfReadError(file.name, error));
    }
  }
  return output.save();
}

/** Converts PNG and JPEG images into one PDF. Runs fully in the browser. */
export async function imagesToPdf(files: File[], pageSize: "fit" | "a4" = "a4"): Promise<Uint8Array> {
  if (files.length === 0) throw new Error("Select at least one image.");
  if (files.length > 50) throw new Error("You can add up to 50 images at once.");
  const tooLarge = checkTotalSize(files);
  if (tooLarge) throw new Error(tooLarge);

  const pdf = await PDFDocument.create();
  for (const file of files) {
    const validation = await validateUploadInBrowser(file, IMAGE_UPLOAD_POLICY);
    if (!validation.ok) throw new Error(`${file.name}: ${validation.error}`);
    const bytes = new Uint8Array(await file.arrayBuffer());
    const kind = detectFileSignature(bytes);
    let image;
    try {
      image = kind === "png" ? await pdf.embedPng(bytes) : await pdf.embedJpg(bytes);
    } catch {
      throw new Error(`${file.name}: could not read this image.`);
    }

    if (pageSize === "fit") {
      const page = pdf.addPage([image.width, image.height]);
      page.drawImage(image, { x: 0, y: 0, width: image.width, height: image.height });
    } else {
      const a4Width = 595.28;
      const a4Height = 841.89;
      const margin = 28;
      const maxWidth = a4Width - margin * 2;
      const maxHeight = a4Height - margin * 2;
      const scale = Math.min(maxWidth / image.width, maxHeight / image.height);
      const width = image.width * scale;
      const height = image.height * scale;
      const page = pdf.addPage([a4Width, a4Height]);
      page.drawImage(image, {
        x: (a4Width - width) / 2,
        y: (a4Height - height) / 2,
        width,
        height,
      });
    }
  }
  return pdf.save();
}

export { downloadBlob, downloadBytes, downloadText } from "@/lib/download";
