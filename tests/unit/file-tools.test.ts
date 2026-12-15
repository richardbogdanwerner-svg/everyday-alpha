import { describe, expect, it } from "vitest";
import { PDFDocument } from "pdf-lib";
import { checkTotalSize, describePdfReadError, imagesToPdf, MAX_TOTAL_FILE_BYTES, mergePdfs } from "@/modules/file-tools/pdf";

async function makePdf(pages: number, size: [number, number] = [300, 400]): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  for (let i = 0; i < pages; i++) doc.addPage(size);
  return doc.save();
}

async function makeFile(name: string, bytes: Uint8Array, type: string): Promise<File> {
  return new File([new Uint8Array(bytes)], name, { type });
}

describe("checkTotalSize", () => {
  it("accepts files under the limit", () => {
    expect(checkTotalSize([{ size: 10 }, { size: 20 }], 100)).toBeNull();
  });

  it("rejects files over the limit with a clear message", () => {
    const message = checkTotalSize([{ size: 80 }, { size: 30 }], 100);
    expect(message).toContain("The selected files total");
    expect(message).toContain("100 B");
  });

  it("uses the default 200 MB batch limit", () => {
    expect(checkTotalSize([{ size: MAX_TOTAL_FILE_BYTES }])).toBeNull();
    expect(checkTotalSize([{ size: MAX_TOTAL_FILE_BYTES + 1 }])).not.toBeNull();
  });
});

describe("describePdfReadError", () => {
  it("names a password-protected PDF", () => {
    const error = new Error("Input document to `PDFDocument.load` is encrypted.");
    expect(describePdfReadError("secret.pdf", error)).toBe(
      "secret.pdf: this PDF is password protected. Remove the password, then try again.",
    );
  });

  it("reports other read failures as damage", () => {
    expect(describePdfReadError("bad.pdf", new Error("boom"))).toBe("bad.pdf: could not read this PDF. The file may be damaged.");
  });
});

describe("mergePdfs", () => {
  it("merges files in the given order and keeps every page", async () => {
    const first = await makeFile("a.pdf", await makePdf(2, [595, 842]), "application/pdf");
    const second = await makeFile("b.pdf", await makePdf(3), "application/pdf");
    const merged = await mergePdfs([first, second]);
    const doc = await PDFDocument.load(merged);
    expect(doc.getPageCount()).toBe(5);
    expect(Math.round(doc.getPage(0).getWidth())).toBe(595);
    expect(Math.round(doc.getPage(2).getWidth())).toBe(300);
  });

  it("rejects a file whose content is not a PDF", async () => {
    const good = await makeFile("a.pdf", await makePdf(1), "application/pdf");
    const fake = await makeFile("b.pdf", new TextEncoder().encode("plain text"), "application/pdf");
    await expect(mergePdfs([good, fake])).rejects.toThrow("does not match its extension");
  });

  it("reports a damaged PDF with a clear message", async () => {
    const good = await makeFile("a.pdf", await makePdf(1), "application/pdf");
    const broken = await makeFile("broken.pdf", new TextEncoder().encode("%PDF-1.4\nthis is not a real pdf\n"), "application/pdf");
    await expect(mergePdfs([good, broken])).rejects.toThrow("broken.pdf: could not read this PDF. The file may be damaged.");
  });

  it("needs at least two files", async () => {
    await expect(mergePdfs([])).rejects.toThrow("at least two");
  });
});

describe("imagesToPdf", () => {
  it("rejects a PNG whose signature does not match", async () => {
    const fake = await makeFile("a.png", new TextEncoder().encode("not an image"), "image/png");
    await expect(imagesToPdf([fake])).rejects.toThrow("does not match its extension");
  });

  it("needs at least one image", async () => {
    await expect(imagesToPdf([])).rejects.toThrow("at least one image");
  });
});
