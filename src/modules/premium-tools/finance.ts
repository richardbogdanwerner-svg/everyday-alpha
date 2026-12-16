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
  /** Extra amount paid on top of the monthly payment. Optional. */
  extraMonthly?: number;
}

export interface LoanYearRow {
  year: number;
  principalPaid: number;
  interestPaid: number;
  balance: number;
}

export interface LoanMonthRow {
  month: number;
  payment: number;
  principalPaid: number;
  interestPaid: number;
  balance: number;
}

export interface LoanResult {
  months: number;
  monthlyPayment: number;
  /** Monthly payment plus the extra amount. */
  totalMonthlyPayment: number;
  extraMonthly: number;
  totalInterest: number;
  totalPaid: number;
  /** Rounded share of the total paid that goes to interest, 0 to 1. */
  interestShare: number;
  /** Months and interest for the same loan with no extra payment. */
  baseMonths: number;
  baseTotalInterest: number;
  monthsSaved: number;
  interestSaved: number;
  schedule: LoanYearRow[];
  monthlySchedule: LoanMonthRow[];
}

interface ScheduleRun {
  rows: LoanMonthRow[];
  interestTotal: number;
  paidTotal: number;
}

/** Runs a month-by-month payment plan and stops when the balance reaches zero. */
function runSchedule(principal: number, monthlyRate: number, basePayment: number, extra: number): ScheduleRun {
  const rows: LoanMonthRow[] = [];
  let balance = principal;
  let interestTotal = 0;
  let paidTotal = 0;
  const limit = 12 * 60 + 1;
  while (balance > 0.005 && rows.length < limit) {
    const month = rows.length + 1;
    const interest = balance * monthlyRate;
    const due = balance + interest;
    const payment = Math.min(due, basePayment + extra);
    const principalPart = payment - interest;
    balance = Math.max(0, balance - principalPart);
    interestTotal += interest;
    paidTotal += payment;
    rows.push({
      month,
      payment: roundMoney(payment),
      principalPaid: roundMoney(principalPart),
      interestPaid: roundMoney(interest),
      balance: roundMoney(balance),
    });
    if (payment <= interest + 0.000001) break;
  }
  return { rows, interestTotal: roundMoney(interestTotal), paidTotal: roundMoney(paidTotal) };
}

function yearlySchedule(rows: LoanMonthRow[]): LoanYearRow[] {
  const years: LoanYearRow[] = [];
  let principalPaid = 0;
  let interestPaid = 0;
  for (const row of rows) {
    principalPaid += row.principalPaid;
    interestPaid += row.interestPaid;
    if (row.month % 12 === 0 || row.month === rows.length) {
      years.push({
        year: Math.ceil(row.month / 12),
        principalPaid: roundMoney(principalPaid),
        interestPaid: roundMoney(interestPaid),
        balance: row.balance,
      });
      principalPaid = 0;
      interestPaid = 0;
    }
  }
  return years;
}

/**
 * Calculates a fixed-rate loan with monthly payments (the standard annuity
 * formula), plus an optional extra payment each month. All amounts are rounded
 * to whole cents at the end.
 */
export function calculateLoan(input: LoanInput): LoanResult {
  const { principal, annualRatePercent, years } = input;
  const extraMonthly = input.extraMonthly ?? 0;
  if (!Number.isFinite(principal) || principal <= 0) throw new Error("Enter a loan amount greater than zero.");
  if (principal > 1e12) throw new Error("The loan amount is too large.");
  if (!Number.isFinite(annualRatePercent) || annualRatePercent < 0) throw new Error("The interest rate cannot be negative.");
  if (annualRatePercent > 100) throw new Error("The interest rate must be 100% or less.");
  if (!Number.isFinite(years) || years <= 0) throw new Error("Enter a term greater than zero.");
  if (!Number.isFinite(extraMonthly) || extraMonthly < 0) throw new Error("The extra payment cannot be negative.");
  if (extraMonthly > principal) throw new Error("The extra payment cannot be larger than the loan amount.");
  const months = Math.round(years * 12);
  if (months < 1) throw new Error("The term must be at least one month.");
  if (months > 12 * 60) throw new Error("The term can be at most 60 years.");

  const monthlyRate = annualRatePercent / 100 / 12;
  const monthlyPayment =
    monthlyRate === 0
      ? principal / months
      : (principal * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -months));

  const withExtra = runSchedule(principal, monthlyRate, monthlyPayment, extraMonthly);
  const baseline = extraMonthly > 0 ? runSchedule(principal, monthlyRate, monthlyPayment, 0) : withExtra;

  const totalPaid = withExtra.paidTotal;
  const totalInterest = withExtra.interestTotal;
  return {
    months: withExtra.rows.length,
    monthlyPayment: roundMoney(monthlyPayment),
    totalMonthlyPayment: roundMoney(monthlyPayment + extraMonthly),
    extraMonthly: roundMoney(extraMonthly),
    totalInterest,
    totalPaid,
    interestShare: totalPaid > 0 ? totalInterest / totalPaid : 0,
    baseMonths: baseline.rows.length,
    baseTotalInterest: baseline.interestTotal,
    monthsSaved: Math.max(0, baseline.rows.length - withExtra.rows.length),
    interestSaved: roundMoney(Math.max(0, baseline.interestTotal - totalInterest)),
    schedule: yearlySchedule(withExtra.rows),
    monthlySchedule: withExtra.rows,
  };
}

/** Builds a spreadsheet-ready CSV of the month-by-month loan payment plan. */
export function loanScheduleCsv(result: LoanResult): string {
  const lines: string[] = [
    "Month,Payment,Principal,Interest,Balance",
    ...result.monthlySchedule.map((row) =>
      [row.month, row.payment.toFixed(2), row.principalPaid.toFixed(2), row.interestPaid.toFixed(2), row.balance.toFixed(2)].join(","),
    ),
    "",
    `Monthly payment,${result.monthlyPayment.toFixed(2)}`,
    `Extra payment,${result.extraMonthly.toFixed(2)}`,
    `Months,${result.months}`,
    `Total paid,${result.totalPaid.toFixed(2)}`,
    `Total interest,${result.totalInterest.toFixed(2)}`,
  ];
  return lines.join("\n");
}

// ── Invoice totals ────────────────────────────────────────────
export interface InvoiceLine {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface InvoiceTotalsOptions {
  /** Discount taken off the subtotal, in percent. */
  discountPercent?: number;
  /** Money already received from the client, for example a deposit. */
  amountPaid?: number;
}

export interface InvoiceTotals {
  subtotal: number;
  discountAmount: number;
  taxableAmount: number;
  taxAmount: number;
  total: number;
  amountPaid: number;
  balanceDue: number;
  itemCount: number;
}

export function lineTotal(item: Pick<InvoiceLine, "quantity" | "unitPrice">): number {
  const quantity = Number.isFinite(item.quantity) && item.quantity > 0 ? item.quantity : 0;
  const unitPrice = Number.isFinite(item.unitPrice) && item.unitPrice > 0 ? item.unitPrice : 0;
  return roundMoney(quantity * unitPrice);
}

export function calculateInvoiceTotals(
  items: InvoiceLine[],
  taxPercent: number,
  options: InvoiceTotalsOptions = {},
): InvoiceTotals {
  if (!Number.isFinite(taxPercent) || taxPercent < 0 || taxPercent > 100) {
    throw new Error("Tax must be between 0 and 100%.");
  }
  const discountPercent = options.discountPercent ?? 0;
  if (!Number.isFinite(discountPercent) || discountPercent < 0 || discountPercent > 100) {
    throw new Error("The discount must be between 0 and 100%.");
  }
  const amountPaid = options.amountPaid ?? 0;
  if (!Number.isFinite(amountPaid) || amountPaid < 0) throw new Error("The amount paid cannot be negative.");

  const subtotal = roundMoney(items.reduce((sum, item) => sum + lineTotal(item), 0));
  const discountAmount = roundMoney((subtotal * discountPercent) / 100);
  const taxableAmount = roundMoney(subtotal - discountAmount);
  const taxAmount = roundMoney((taxableAmount * taxPercent) / 100);
  const total = roundMoney(taxableAmount + taxAmount);
  const paid = roundMoney(Math.min(amountPaid, total));
  return {
    subtotal,
    discountAmount,
    taxableAmount,
    taxAmount,
    total,
    amountPaid: paid,
    balanceDue: roundMoney(total - paid),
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
