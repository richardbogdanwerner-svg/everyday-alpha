export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

// ── Loan calculator ───────────────────────────────────────────
export interface LoanInput {
  /** Amount borrowed. */
  principal: number;
  /** Nominal annual interest rate in percent, for example 6.5. */
  annualRatePercent: number;
  /** Term in years. May be a fraction, for example 2.5. */
  years: number;
}

export interface LoanYearRow {
  year: number;
  principalPaid: number;
  interestPaid: number;
  balance: number;
}

export interface LoanResult {
  months: number;
  monthlyPayment: number;
  totalInterest: number;
  totalPaid: number;
  /** Rounded share of the total paid that goes to interest, 0 to 1. */
  interestShare: number;
  schedule: LoanYearRow[];
}

/**
 * Calculates a fixed-rate loan with monthly payments (the standard annuity
 * formula). All amounts are rounded to whole cents at the end.
 */
export function calculateLoan(input: LoanInput): LoanResult {
  const { principal, annualRatePercent, years } = input;
  if (!Number.isFinite(principal) || principal <= 0) throw new Error("Enter a loan amount greater than zero.");
  if (principal > 1e12) throw new Error("The loan amount is too large.");
  if (!Number.isFinite(annualRatePercent) || annualRatePercent < 0) throw new Error("The interest rate cannot be negative.");
  if (annualRatePercent > 100) throw new Error("The interest rate must be 100% or less.");
  if (!Number.isFinite(years) || years <= 0) throw new Error("Enter a term greater than zero.");
  const months = Math.round(years * 12);
  if (months < 1) throw new Error("The term must be at least one month.");
  if (months > 12 * 60) throw new Error("The term can be at most 60 years.");

  const monthlyRate = annualRatePercent / 100 / 12;
  const monthlyPayment =
    monthlyRate === 0
      ? principal / months
      : (principal * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -months));

  const schedule: LoanYearRow[] = [];
  let balance = principal;
  let yearPrincipal = 0;
  let yearInterest = 0;
  for (let month = 1; month <= months; month++) {
    const interest = balance * monthlyRate;
    // The last payment clears any rounding remainder.
    const payment = month === months ? balance + interest : monthlyPayment;
    const principalPart = Math.min(balance, payment - interest);
    balance = Math.max(0, balance - principalPart);
    yearPrincipal += principalPart;
    yearInterest += interest;
    if (month % 12 === 0 || month === months) {
      schedule.push({
        year: Math.ceil(month / 12),
        principalPaid: roundMoney(yearPrincipal),
        interestPaid: roundMoney(yearInterest),
        balance: roundMoney(balance),
      });
      yearPrincipal = 0;
      yearInterest = 0;
    }
  }

  const totalPaid = roundMoney(monthlyPayment * months);
  const totalInterest = roundMoney(Math.max(0, totalPaid - principal));
  return {
    months,
    monthlyPayment: roundMoney(monthlyPayment),
    totalInterest,
    totalPaid,
    interestShare: totalPaid > 0 ? totalInterest / totalPaid : 0,
    schedule,
  };
}

// ── Invoice totals ────────────────────────────────────────────
export interface InvoiceLine {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface InvoiceTotals {
  subtotal: number;
  taxAmount: number;
  total: number;
  itemCount: number;
}

export function lineTotal(item: Pick<InvoiceLine, "quantity" | "unitPrice">): number {
  const quantity = Number.isFinite(item.quantity) && item.quantity > 0 ? item.quantity : 0;
  const unitPrice = Number.isFinite(item.unitPrice) && item.unitPrice > 0 ? item.unitPrice : 0;
  return roundMoney(quantity * unitPrice);
}

export function calculateInvoiceTotals(items: InvoiceLine[], taxPercent: number): InvoiceTotals {
  if (!Number.isFinite(taxPercent) || taxPercent < 0 || taxPercent > 100) {
    throw new Error("Tax must be between 0 and 100%.");
  }
  const subtotal = roundMoney(items.reduce((sum, item) => sum + lineTotal(item), 0));
  const taxAmount = roundMoney((subtotal * taxPercent) / 100);
  return {
    subtotal,
    taxAmount,
    total: roundMoney(subtotal + taxAmount),
    itemCount: items.filter((item) => item.description.trim() !== "" || lineTotal(item) > 0).length,
  };
}

export function formatInvoiceMoney(value: number, currency: string): string {
  const amount = (Math.round((value + Number.EPSILON) * 100) / 100).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${currency} ${amount}`;
}

export function formatInvoiceQuantity(value: number): string {
  if (!Number.isFinite(value)) return "0";
  return Number.isInteger(value) ? String(value) : value.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
}
