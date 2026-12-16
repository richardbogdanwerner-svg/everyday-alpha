import { degrees, PDFDocument } from "pdf-lib";
import { PDF_UPLOAD_POLICY, describePdfReadError } from "./pdf";
import { validateUploadInBrowser } from "@/lib/security/uploads";

export interface PdfPageInfo {
  width: number;
  height: number;
}

export interface PdfInfo {
  pageCount: number;
  pages: PdfPageInfo[];
}

export interface OrganizePlanItem {
  /** Zero-based page index in the source PDF. */
  sourceIndex: number;
  /** Extra clockwise rotation in degrees: 0, 90, 180 or 270. */
  rotation: number;
}

/** Reads a PDF in the browser and returns the size of every page. */
export async function inspectPdf(file: File): Promise<PdfInfo> {
  const validation = await validateUploadInBrowser(file, PDF_UPLOAD_POLICY);
  if (!validation.ok) throw new Error(validation.error);
  try {
    const doc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: false });
    if (doc.isEncrypted) throw new Error("encrypted");
    const pages = doc.getPages().map((page) => {
      const { width, height } = page.getSize();
      return { width: Math.round(width), height: Math.round(height) };
    });
    if (pages.length === 0) throw new Error("empty");
    return { pageCount: pages.length, pages };
  } catch (error) {
    const message = describePdfReadError(file.name, error);
    throw new Error(message.replace(`${file.name}: `, ""));
  }
}

/** Builds a new PDF from the selected pages, in order, with extra rotation. */
export async function organizePdf(file: File, plan: OrganizePlanItem[]): Promise<Uint8Array> {
  if (plan.length === 0) throw new Error("Keep at least one page in the PDF.");
  const validation = await validateUploadInBrowser(file, PDF_UPLOAD_POLICY);
  if (!validation.ok) throw new Error(validation.error);

  try {
    const source = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: false });
    const output = await PDFDocument.create();
    const pageCount = source.getPageCount();
    for (const item of plan) {
      if (!Number.isInteger(item.sourceIndex) || item.sourceIndex < 0 || item.sourceIndex >= pageCount) {
        throw new Error("The page list does not match this PDF. Load the file again.");
      }
      const [copied] = await output.copyPages(source, [item.sourceIndex]);
      if (!copied) continue;
      const base = copied.getRotation().angle;
      const extra = ((item.rotation % 360) + 360) % 360;
      copied.setRotation(degrees((base + extra) % 360));
      output.addPage(copied);
    }
    return output.save();
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("The page list")) throw error;
    throw new Error(describePdfReadError(file.name, error).replace(`${file.name}: `, ""));
  }
}
