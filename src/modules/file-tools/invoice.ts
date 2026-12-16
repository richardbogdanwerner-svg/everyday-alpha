import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import {
  calculateInvoiceTotals,
  formatInvoiceMoney,
  formatInvoiceQuantity,
  lineTotal,
  type InvoiceLine,
} from "@/modules/premium-tools/finance";

export interface InvoiceData {
  fromName: string;
  fromDetails: string;
  toName: string;
  toDetails: string;
  invoiceNumber: string;
  issueDate: string;
  dueDate: string;
  /** Short currency code such as USD, EUR or GBP. */
  currency: string;
  items: InvoiceLine[];
  taxPercent: number;
  /** Discount taken off the subtotal, in percent. Optional. */
  discountPercent?: number;
  /** Money already received, for example a deposit. Optional. */
  amountPaid?: number;
  notes: string;
}

const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;
const MARGIN = 48;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;

const INK = rgb(0.09, 0.09, 0.12);
const MUTED = rgb(0.42, 0.42, 0.48);
const LINE = rgb(0.87, 0.87, 0.91);
const BRAND = rgb(0.42, 0.24, 0.86);
const BRAND_DARK = rgb(0.24, 0.14, 0.6);
const SOFT = rgb(0.96, 0.95, 1);

function wrapText(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const paragraphs = text.replace(/\r\n/g, "\n").split("\n");
  const lines: string[] = [];
  for (const paragraph of paragraphs) {
    const words = paragraph.split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push("");
      continue;
    }
    let current = "";
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        // Hard-split a single word that is longer than a whole line.
        let rest = word;
        while (font.widthOfTextAtSize(rest, size) > maxWidth && rest.length > 1) {
          let cut = rest.length - 1;
          while (cut > 1 && font.widthOfTextAtSize(rest.slice(0, cut), size) > maxWidth) cut--;
          lines.push(rest.slice(0, cut));
          rest = rest.slice(cut);
        }
        current = rest;
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

function safeText(value: string, fallback = ""): string {
  const clean = value.replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/[\u2013\u2014]/g, "-");
  return clean.trim() ? clean.trim() : fallback;
}

/**
 * Builds a clean one-page (or multi-page) invoice PDF in the browser.
 * The PDF uses standard Helvetica fonts, so it stays small and opens anywhere.
 */
export async function buildInvoicePdf(data: InvoiceData): Promise<Uint8Array> {
  const currency = data.currency.trim().toUpperCase();
  if (!/^[A-Z]{3}$/.test(currency)) throw new Error("Use a three-letter currency code such as USD.");
  const fromName = safeText(data.fromName);
  if (!fromName) throw new Error("Add your business or your name.");
  const toName = safeText(data.toName);
  if (!toName) throw new Error("Add the client name.");
  const items = data.items.filter((item) => safeText(item.description) !== "" || lineTotal(item) > 0);
  if (items.length === 0) throw new Error("Add at least one invoice line with a description.");
  const discountPercent = data.discountPercent ?? 0;
  const amountPaid = data.amountPaid ?? 0;
  const totals = calculateInvoiceTotals(items, data.taxPercent, { discountPercent, amountPaid });

  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  let page: PDFPage = pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  let y = PAGE_HEIGHT - MARGIN;

  function newPage() {
    page = pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
    y = PAGE_HEIGHT - MARGIN;
  }

  function ensureSpace(needed: number) {
    if (y - needed < MARGIN + 36) newPage();
  }

  // Header band
  page.drawRectangle({ x: 0, y: PAGE_HEIGHT - 132, width: PAGE_WIDTH, height: 132, color: BRAND_DARK });
  page.drawRectangle({ x: 0, y: PAGE_HEIGHT - 132, width: PAGE_WIDTH * 0.5, height: 132, color: BRAND, opacity: 0.55 });
  page.drawText("INVOICE", { x: MARGIN, y: PAGE_HEIGHT - 82, size: 30, font: bold, color: rgb(1, 1, 1) });
  page.drawText(safeText(data.invoiceNumber ? `#${data.invoiceNumber.replace(/^#/, "")}` : "", "Draft"), {
    x: MARGIN,
    y: PAGE_HEIGHT - 106,
    size: 11,
    font,
    color: rgb(0.88, 0.85, 1),
  });
  const issuedLabel = `Issued: ${safeText(data.issueDate, "-")}`;
  const dueLabel = `Due: ${safeText(data.dueDate, "-")}`;
  page.drawText(issuedLabel, {
    x: PAGE_WIDTH - MARGIN - font.widthOfTextAtSize(issuedLabel, 10),
    y: PAGE_HEIGHT - 70,
    size: 10,
    font,
    color: rgb(0.92, 0.9, 1),
  });
  page.drawText(dueLabel, {
    x: PAGE_WIDTH - MARGIN - font.widthOfTextAtSize(dueLabel, 10),
    y: PAGE_HEIGHT - 86,
    size: 10,
    font,
    color: rgb(0.92, 0.9, 1),
  });

  y = PAGE_HEIGHT - 164;

  // From / To columns
  const colWidth = (CONTENT_WIDTH - 24) / 2;
  page.drawText("FROM", { x: MARGIN, y, size: 8, font: bold, color: MUTED });
  page.drawText("BILL TO", { x: MARGIN + colWidth + 24, y, size: 8, font: bold, color: MUTED });
  y -= 16;
  const fromLines = wrapText(fromName, bold, 11, colWidth);
  const fromDetailLines = wrapText(safeText(data.fromDetails), font, 9.5, colWidth);
  const toLines = wrapText(toName, bold, 11, colWidth);
  const toDetailLines = wrapText(safeText(data.toDetails), font, 9.5, colWidth);
  let leftY = y;
  for (const line of fromLines) {
    page.drawText(line, { x: MARGIN, y: leftY, size: 11, font: bold, color: INK });
    leftY -= 14;
  }
  for (const line of fromDetailLines) {
    page.drawText(line, { x: MARGIN, y: leftY, size: 9.5, font, color: MUTED });
    leftY -= 12.5;
  }
  let rightY = y;
  for (const line of toLines) {
    page.drawText(line, { x: MARGIN + colWidth + 24, y: rightY, size: 11, font: bold, color: INK });
    rightY -= 14;
  }
  for (const line of toDetailLines) {
    page.drawText(line, { x: MARGIN + colWidth + 24, y: rightY, size: 9.5, font, color: MUTED });
    rightY -= 12.5;
  }
  y = Math.min(leftY, rightY) - 18;

  // Table header
  const colDesc = MARGIN + 10;
  const colQty = MARGIN + CONTENT_WIDTH - 210;
  const colPrice = MARGIN + CONTENT_WIDTH - 120;
  const colAmount = MARGIN + CONTENT_WIDTH - 10;
  const descWidth = colQty - colDesc - 18;

  function drawTableHeader() {
    page.drawRectangle({ x: MARGIN, y: y - 8, width: CONTENT_WIDTH, height: 26, color: SOFT });
    page.drawText("DESCRIPTION", { x: colDesc, y: y, size: 8, font: bold, color: BRAND_DARK });
    page.drawText("QTY", { x: colQty, y: y, size: 8, font: bold, color: BRAND_DARK });
    page.drawText("RATE", { x: colPrice, y: y, size: 8, font: bold, color: BRAND_DARK });
    const label = "AMOUNT";
    page.drawText(label, { x: colAmount - bold.widthOfTextAtSize(label, 8), y: y, size: 8, font: bold, color: BRAND_DARK });
    y -= 24;
  }

  drawTableHeader();

  for (const item of items) {
    const description = safeText(item.description, "Item");
    const lines = wrapText(description, font, 10, descWidth);
    const rowHeight = Math.max(22, lines.length * 13 + 9);
    if (y - rowHeight < MARGIN + 190) {
      newPage();
      drawTableHeader();
    }
    let lineY = y;
    for (const line of lines) {
      page.drawText(line, { x: colDesc, y: lineY, size: 10, font, color: INK });
      lineY -= 13;
    }
    const qty = formatInvoiceQuantity(item.quantity);
    const price = formatInvoiceMoney(item.unitPrice, currency);
    const amount = formatInvoiceMoney(lineTotal(item), currency);
    page.drawText(qty, { x: colQty, y, size: 10, font, color: INK });
    page.drawText(price, { x: colPrice, y, size: 10, font, color: MUTED });
    page.drawText(amount, { x: colAmount - bold.widthOfTextAtSize(amount, 10), y, size: 10, font: bold, color: INK });
    y -= rowHeight;
    page.drawLine({ start: { x: MARGIN, y: y + 5 }, end: { x: MARGIN + CONTENT_WIDTH, y: y + 5 }, thickness: 0.6, color: LINE });
  }

  // Totals block
  y -= 10;
  const totalsWidth = 230;
  const totalsX = PAGE_WIDTH - MARGIN - totalsWidth;
  const labelX = totalsX + 12;
  const valueRight = PAGE_WIDTH - MARGIN - 12;

  function totalRow(label: string, value: string, strong = false) {
    const size = strong ? 12 : 10;
    const useFont = strong ? bold : font;
    page.drawText(label, { x: labelX, y, size, font: useFont, color: strong ? INK : MUTED });
    page.drawText(value, { x: valueRight - useFont.widthOfTextAtSize(value, size), y, size, font: useFont, color: INK });
    y -= strong ? 24 : 17;
  }

  ensureSpace(150);
  totalRow("Subtotal", formatInvoiceMoney(totals.subtotal, currency));
  if (totals.discountAmount > 0) {
    totalRow(`Discount (${discountPercent}%)`, `-${formatInvoiceMoney(totals.discountAmount, currency)}`);
  }
  totalRow(`Tax (${Number.isFinite(data.taxPercent) ? data.taxPercent : 0}%)`, formatInvoiceMoney(totals.taxAmount, currency));
  page.drawRectangle({ x: totalsX, y: y - 8, width: totalsWidth, height: 34, color: SOFT });
  y += 6;
  totalRow("TOTAL", formatInvoiceMoney(totals.total, currency), true);
  if (totals.amountPaid > 0) {
    totalRow("Paid", `-${formatInvoiceMoney(totals.amountPaid, currency)}`);
    totalRow("BALANCE DUE", formatInvoiceMoney(totals.balanceDue, currency), true);
  }
  y -= 10;

  // Notes
  const notes = safeText(data.notes);
  if (notes) {
    const lines = wrapText(notes, font, 9.5, CONTENT_WIDTH - 20);
    ensureSpace(lines.length * 13 + 34);
    page.drawText("NOTES", { x: MARGIN, y, size: 8, font: bold, color: MUTED });
    y -= 15;
    for (const line of lines) {
      page.drawText(line, { x: MARGIN, y, size: 9.5, font, color: MUTED });
      y -= 13;
    }
  }

  // Footer
  page.drawText("Made with EVERYDAY - every invoice stays in your browser.", {
    x: MARGIN,
    y: MARGIN - 14,
    size: 8,
    font,
    color: MUTED,
  });

  return pdf.save();
}
