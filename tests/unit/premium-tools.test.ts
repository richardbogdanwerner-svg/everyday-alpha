import { describe, expect, it } from "vitest";
import { calculateInvoiceTotals, calculateLoan, loanScheduleCsv, type InvoiceLine } from "@/modules/premium-tools/finance";
import { splitForSpeech } from "@/modules/premium-tools/speech";

function line(id: string, description: string, quantity: number, unitPrice: number): InvoiceLine {
  return { id, description, quantity, unitPrice };
}

describe("loan calculator", () => {
  it("matches the standard monthly payment", () => {
    const result = calculateLoan({ principal: 250000, annualRatePercent: 6.5, years: 20 });
    expect(result.monthlyPayment).toBeCloseTo(1863.93, 1);
    expect(result.months).toBe(240);
    expect(result.baseMonths).toBe(240);
    expect(result.monthsSaved).toBe(0);
    expect(result.interestSaved).toBe(0);
    expect(result.schedule).toHaveLength(20);
    expect(result.schedule.at(-1)?.balance).toBe(0);
  });

  it("finishes the loan sooner when an extra payment is added", () => {
    const base = calculateLoan({ principal: 250000, annualRatePercent: 6.5, years: 20 });
    const faster = calculateLoan({ principal: 250000, annualRatePercent: 6.5, years: 20, extraMonthly: 200 });
    expect(faster.months).toBeLessThan(base.months);
    expect(faster.monthsSaved).toBe(base.months - faster.months);
    expect(faster.totalInterest).toBeLessThan(base.totalInterest);
    expect(faster.interestSaved).toBeCloseTo(base.totalInterest - faster.totalInterest, 2);
    expect(faster.monthlySchedule).toHaveLength(faster.months);
    expect(faster.monthlySchedule.at(-1)?.balance).toBe(0);
    expect(faster.totalMonthlyPayment).toBeCloseTo(base.monthlyPayment + 200, 2);
  });

  it("handles a zero-interest loan", () => {
    const result = calculateLoan({ principal: 1200, annualRatePercent: 0, years: 1 });
    expect(result.monthlyPayment).toBe(100);
    expect(result.totalInterest).toBe(0);
    expect(result.totalPaid).toBe(1200);
  });

  it("rejects bad input", () => {
    expect(() => calculateLoan({ principal: 0, annualRatePercent: 5, years: 10 })).toThrow();
    expect(() => calculateLoan({ principal: 1000, annualRatePercent: -1, years: 10 })).toThrow();
    expect(() => calculateLoan({ principal: 1000, annualRatePercent: 5, years: 10, extraMonthly: -5 })).toThrow();
    expect(() => calculateLoan({ principal: 1000, annualRatePercent: 5, years: 10, extraMonthly: 5000 })).toThrow();
  });

  it("writes a CSV with a row for every month", () => {
    const result = calculateLoan({ principal: 1000, annualRatePercent: 12, years: 1 });
    const csv = loanScheduleCsv(result);
    const rows = csv.split("\n");
    expect(rows[0]).toBe("Month,Payment,Principal,Interest,Balance");
    expect(rows.filter((row) => /^\d+,/.test(row))).toHaveLength(12);
    expect(csv).toContain("Total interest,66.19");
  });
});

describe("invoice totals", () => {
  const items = [line("a", "Design", 2, 100), line("b", "Hosting", 1, 40)];

  it("adds tax to the subtotal", () => {
    const totals = calculateInvoiceTotals(items, 20);
    expect(totals.subtotal).toBe(240);
    expect(totals.taxAmount).toBe(48);
    expect(totals.total).toBe(288);
    expect(totals.balanceDue).toBe(288);
  });

  it("takes the discount off before tax", () => {
    const totals = calculateInvoiceTotals(items, 10, { discountPercent: 25 });
    expect(totals.subtotal).toBe(240);
    expect(totals.discountAmount).toBe(60);
    expect(totals.taxableAmount).toBe(180);
    expect(totals.taxAmount).toBe(18);
    expect(totals.total).toBe(198);
  });

  it("shows the balance after a deposit", () => {
    const totals = calculateInvoiceTotals(items, 0, { amountPaid: 100 });
    expect(totals.total).toBe(240);
    expect(totals.amountPaid).toBe(100);
    expect(totals.balanceDue).toBe(140);
  });

  it("does not take more money than the invoice total", () => {
    const totals = calculateInvoiceTotals(items, 0, { amountPaid: 1000 });
    expect(totals.amountPaid).toBe(240);
    expect(totals.balanceDue).toBe(0);
  });

  it("rejects a discount over 100 percent", () => {
    expect(() => calculateInvoiceTotals(items, 10, { discountPercent: 150 })).toThrow();
  });
});

describe("splitForSpeech", () => {
  it("splits on sentence ends", () => {
    expect(splitForSpeech("One. Two! Three?")).toEqual(["One.", "Two!", "Three?"]);
  });

  it("returns nothing for empty text", () => {
    expect(splitForSpeech("   ")).toEqual([]);
  });

  it("keeps very long text in small pieces", () => {
    const text = Array.from({ length: 400 }, (_, index) => `word${index}`).join(" ");
    const chunks = splitForSpeech(text);
    expect(chunks.length).toBeGreaterThan(1);
    for (const chunk of chunks) {
      expect(chunk.length).toBeLessThanOrEqual(221);
      expect(chunk.length).toBeGreaterThan(0);
    }
    expect(chunks.join(" ").replace(/\s+/g, " ")).toBe(text);
  });
});
