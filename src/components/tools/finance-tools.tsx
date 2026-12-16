"use client";

import * as React from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { downloadText } from "@/lib/download";
import { calculateDiscount, savingsProjection, splitBill } from "@/modules/calculators/logic";
import { calculateLoan, loanScheduleCsv } from "@/modules/premium-tools/finance";
import { ErrorAlert, Field, Stat } from "./shared";

function money(value: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
}

export function DiscountCalculatorTool() {
  const [price, setPrice] = React.useState("100");
  const [discount, setDiscount] = React.useState("20");
  const [tax, setTax] = React.useState("0");

  const result = React.useMemo(() => {
    if (price.trim() === "" || discount.trim() === "" || tax.trim() === "") return null;
    try {
      return { ok: true as const, data: calculateDiscount(Number(price), Number(discount), Number(tax) || 0) };
    } catch (error) {
      return { ok: false as const, error: (error as Error).message };
    }
  }, [price, discount, tax]);

  const data = result?.ok ? result.data : null;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Original price ($)" htmlFor="disc-price">
          <Input id="disc-price" type="number" min={0} step="0.01" value={price} onChange={(event) => setPrice(event.target.value)} />
        </Field>
        <Field label="Discount (%)" htmlFor="disc-percent">
          <Input id="disc-percent" type="number" min={0} max={100} step="0.1" value={discount} onChange={(event) => setDiscount(event.target.value)} />
        </Field>
        <Field label="Sales tax (%)" htmlFor="disc-tax" hint="Optional">
          <Input id="disc-tax" type="number" min={0} max={100} step="0.1" value={tax} onChange={(event) => setTax(event.target.value)} />
        </Field>
      </div>
      {result && !result.ok ? <ErrorAlert message={result.error} /> : null}
      {data ? (
        <>
          <div className="rounded-xl border border-primary/30 bg-accent p-5" role="status">
            <p className="text-xs font-medium uppercase tracking-wider text-accent-foreground">Final price</p>
            <p className="mt-1 text-4xl font-semibold tabular-nums tracking-tight">{money(data.finalPrice)}</p>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="You save" value={money(data.discountAmount)} accent />
            <Stat label="Price after discount" value={money(data.priceAfterDiscount)} />
            <Stat label="Tax" value={money(data.taxAmount)} />
            <Stat label="Discount applied" value={`${Number(discount) || 0}%`} />
          </div>
        </>
      ) : null}
    </div>
  );
}

export function SplitBillCalculatorTool() {
  const [total, setTotal] = React.useState("120");
  const [people, setPeople] = React.useState("4");
  const [tip, setTip] = React.useState("15");
  const [tax, setTax] = React.useState("0");

  const result = React.useMemo(() => {
    if ([total, people, tip, tax].some((value) => value.trim() === "")) return null;
    try {
      return { ok: true as const, data: splitBill(Number(total), Number(people), Number(tip) || 0, Number(tax) || 0) };
    } catch (error) {
      return { ok: false as const, error: (error as Error).message };
    }
  }, [total, people, tip, tax]);

  const data = result?.ok ? result.data : null;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Field label="Bill total ($)" htmlFor="split-total">
          <Input id="split-total" type="number" min={0} step="0.01" value={total} onChange={(event) => setTotal(event.target.value)} />
        </Field>
        <Field label="People" htmlFor="split-people">
          <Input id="split-people" type="number" min={1} step={1} value={people} onChange={(event) => setPeople(event.target.value)} />
        </Field>
        <Field label="Tip (%)" htmlFor="split-tip">
          <Input id="split-tip" type="number" min={0} step="0.5" value={tip} onChange={(event) => setTip(event.target.value)} />
        </Field>
        <Field label="Tax (%)" htmlFor="split-tax" hint="Optional">
          <Input id="split-tax" type="number" min={0} step="0.1" value={tax} onChange={(event) => setTax(event.target.value)} />
        </Field>
      </div>
      {result && !result.ok ? <ErrorAlert message={result.error} /> : null}
      {data ? (
        <>
          <div className="rounded-xl border border-primary/30 bg-accent p-5" role="status">
            <p className="text-xs font-medium uppercase tracking-wider text-accent-foreground">Each person pays</p>
            <p className="mt-1 text-4xl font-semibold tabular-nums tracking-tight">{money(data.perPerson)}</p>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Stat label="Total with tip & tax" value={money(data.grandTotal)} />
            <Stat label="Tip" value={money(data.tipAmount)} />
            <Stat label="Tax" value={money(data.taxAmount)} />
          </div>
          <p className="text-xs text-muted-foreground">Amounts are rounded to whole cents. When a bill does not divide evenly, the per-person amount may differ from the total by a few cents.</p>
        </>
      ) : null}
    </div>
  );
}

export function SavingsCalculatorTool() {
  const [initial, setInitial] = React.useState("1000");
  const [monthly, setMonthly] = React.useState("200");
  const [rate, setRate] = React.useState("5");
  const [years, setYears] = React.useState("10");

  const result = React.useMemo(() => {
    if ([initial, monthly, rate, years].some((value) => value.trim() === "")) return null;
    try {
      return { ok: true as const, data: savingsProjection(Number(initial), Number(monthly), Number(rate), Number(years)) };
    } catch (error) {
      return { ok: false as const, error: (error as Error).message };
    }
  }, [initial, monthly, rate, years]);

  const data = result?.ok ? result.data : null;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Field label="Starting amount ($)" htmlFor="sav-initial">
          <Input id="sav-initial" type="number" min={0} step="0.01" value={initial} onChange={(event) => setInitial(event.target.value)} />
        </Field>
        <Field label="Monthly deposit ($)" htmlFor="sav-monthly">
          <Input id="sav-monthly" type="number" min={0} step="0.01" value={monthly} onChange={(event) => setMonthly(event.target.value)} />
        </Field>
        <Field label="Annual interest rate (%)" htmlFor="sav-rate">
          <Input id="sav-rate" type="number" min={0} step="0.01" value={rate} onChange={(event) => setRate(event.target.value)} />
        </Field>
        <Field label="Years" htmlFor="sav-years" hint="Up to 80 years">
          <Input id="sav-years" type="number" min={0.5} max={80} step="1" value={years} onChange={(event) => setYears(event.target.value)} />
        </Field>
      </div>
      {result && !result.ok ? <ErrorAlert message={result.error} /> : null}
      {data ? (
        <>
          <div className="rounded-xl border border-primary/30 bg-accent p-5" role="status">
            <p className="text-xs font-medium uppercase tracking-wider text-accent-foreground">Projected balance after {data.months} months</p>
            <p className="mt-1 text-4xl font-semibold tabular-nums tracking-tight">{money(data.finalBalance)}</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Stat label="Your contributions" value={money(data.totalContributions)} />
            <Stat label="Interest earned" value={money(data.totalInterest)} accent />
          </div>
          <p className="text-xs text-muted-foreground">Estimate only: deposits are assumed at the end of each month, with monthly compounding. Taxes, fees and inflation are not included.</p>
        </>
      ) : null}
    </div>
  );
}

export function LoanCalculatorTool() {
  const [principal, setPrincipal] = React.useState("250000");
  const [rate, setRate] = React.useState("6.5");
  const [years, setYears] = React.useState("20");
  const [extra, setExtra] = React.useState("0");

  const result = React.useMemo(() => {
    if ([principal, rate, years, extra].some((value) => value.trim() === "")) return null;
    try {
      return {
        ok: true as const,
        data: calculateLoan({
          principal: Number(principal),
          annualRatePercent: Number(rate),
          years: Number(years),
          extraMonthly: Number(extra) || 0,
        }),
      };
    } catch (error) {
      return { ok: false as const, error: (error as Error).message };
    }
  }, [principal, rate, years, extra]);

  const data = result?.ok ? result.data : null;

  function downloadSchedule() {
    if (!data) return;
    downloadText(loanScheduleCsv(data), "everyday-loan-schedule.csv", "text/csv;charset=utf-8");
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Field label="Loan amount ($)" htmlFor="loan-principal">
          <Input id="loan-principal" type="number" min={0} step="100" inputMode="decimal" value={principal} onChange={(event) => setPrincipal(event.target.value)} />
        </Field>
        <Field label="Annual interest rate (%)" htmlFor="loan-rate" hint="Nominal yearly rate">
          <Input id="loan-rate" type="number" min={0} max={100} step="0.01" inputMode="decimal" value={rate} onChange={(event) => setRate(event.target.value)} />
        </Field>
        <Field label="Term (years)" htmlFor="loan-years" hint="Up to 60 years">
          <Input id="loan-years" type="number" min={0.1} max={60} step="0.5" inputMode="decimal" value={years} onChange={(event) => setYears(event.target.value)} />
        </Field>
        <Field label="Extra payment each month ($)" htmlFor="loan-extra" hint="Optional. See what paying more saves.">
          <Input id="loan-extra" type="number" min={0} step="10" inputMode="decimal" value={extra} onChange={(event) => setExtra(event.target.value)} />
        </Field>
      </div>
      {result && !result.ok ? <ErrorAlert message={result.error} /> : null}
      {data ? (
        <>
          <div className="rounded-xl border border-primary/30 bg-accent p-5" role="status">
            <p className="text-xs font-medium uppercase tracking-wider text-accent-foreground">Monthly payment</p>
            <p className="mt-1 text-4xl font-semibold tabular-nums tracking-tight">{money(data.monthlyPayment)}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {data.extraMonthly > 0
                ? `plus ${money(data.extraMonthly)} extra = ${money(data.totalMonthlyPayment)} each month, paid off in ${data.months} ${data.months === 1 ? "month" : "months"}`
                : `for ${data.months} ${data.months === 1 ? "month" : "months"}`}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Stat label="Total paid" value={money(data.totalPaid)} />
            <Stat label="Total interest" value={money(data.totalInterest)} accent />
            <Stat label="Interest share" value={`${(data.interestShare * 100).toFixed(1)}%`} hint="of everything you pay" />
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
            <div className="h-full rounded-full bg-gradient-to-r from-primary via-fuchsia-500 to-cyan-400" style={{ width: `${Math.min(100, Math.max(0, data.interestShare * 100))}%` }} />
          </div>

          {data.extraMonthly > 0 && data.monthsSaved > 0 ? (
            <div className="rounded-xl border border-success/40 bg-success/10 p-4" role="status">
              <p className="text-sm font-medium text-foreground">
                Paying {money(data.extraMonthly)} extra saves you {money(data.interestSaved)} and {data.monthsSaved}{" "}
                {data.monthsSaved === 1 ? "month" : "months"}.
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Without the extra payment: {data.baseMonths} months and {money(data.baseTotalInterest)} interest. With it:{" "}
                {data.months} months and {money(data.totalInterest)} interest.
              </p>
            </div>
          ) : null}

          <details className="group overflow-hidden rounded-xl border border-border bg-card">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-medium [&_summary::-webkit-details-marker]:hidden">
              Year-by-year breakdown
              <span aria-hidden="true" className="text-muted-foreground transition-transform group-open:rotate-45">+</span>
            </summary>
            <div className="overflow-x-auto border-t border-border">
              <table className="w-full min-w-[420px] text-left text-sm">
                <caption className="sr-only">Loan balance by year</caption>
                <thead className="bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th scope="col" className="px-3 py-2 font-medium">Year</th>
                    <th scope="col" className="px-3 py-2 font-medium">Principal paid</th>
                    <th scope="col" className="px-3 py-2 font-medium">Interest paid</th>
                    <th scope="col" className="px-3 py-2 font-medium">Balance left</th>
                  </tr>
                </thead>
                <tbody>
                  {data.schedule.map((row) => (
                    <tr key={row.year} className="border-t border-border">
                      <td className="px-3 py-1.5 text-muted-foreground">{row.year}</td>
                      <td className="px-3 py-1.5 font-mono text-xs tabular-nums">{money(row.principalPaid)}</td>
                      <td className="px-3 py-1.5 font-mono text-xs tabular-nums">{money(row.interestPaid)}</td>
                      <td className="px-3 py-1.5 font-mono text-xs tabular-nums">{money(row.balance)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>

          <details className="group overflow-hidden rounded-xl border border-border bg-card">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-medium [&_summary::-webkit-details-marker]:hidden">
              Month-by-month payments ({data.monthlySchedule.length})
              <span aria-hidden="true" className="text-muted-foreground transition-transform group-open:rotate-45">+</span>
            </summary>
            <div className="max-h-96 overflow-auto border-t border-border">
              <table className="w-full min-w-[420px] text-left text-sm">
                <caption className="sr-only">Every monthly payment</caption>
                <thead className="sticky top-0 bg-muted/80 text-xs uppercase tracking-wider text-muted-foreground backdrop-blur">
                  <tr>
                    <th scope="col" className="px-3 py-2 font-medium">Month</th>
                    <th scope="col" className="px-3 py-2 font-medium">Payment</th>
                    <th scope="col" className="px-3 py-2 font-medium">Principal</th>
                    <th scope="col" className="px-3 py-2 font-medium">Interest</th>
                    <th scope="col" className="px-3 py-2 font-medium">Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {data.monthlySchedule.map((row) => (
                    <tr key={row.month} className="border-t border-border">
                      <td className="px-3 py-1.5 text-muted-foreground">{row.month}</td>
                      <td className="px-3 py-1.5 font-mono text-xs tabular-nums">{money(row.payment)}</td>
                      <td className="px-3 py-1.5 font-mono text-xs tabular-nums">{money(row.principalPaid)}</td>
                      <td className="px-3 py-1.5 font-mono text-xs tabular-nums">{money(row.interestPaid)}</td>
                      <td className="px-3 py-1.5 font-mono text-xs tabular-nums">{money(row.balance)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>

          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" onClick={downloadSchedule}>
              <Download aria-hidden="true" />
              Download schedule (CSV)
            </Button>
            <span className="text-xs text-muted-foreground">Opens in Excel, Numbers or Google Sheets.</span>
          </div>
          <p className="text-xs text-muted-foreground">Estimate only: fixed rate, one payment each month, no fees or insurance. Rounding may differ from your bank by a few cents.</p>
        </>
      ) : null}
    </div>
  );
}

export const FINANCE_TOOLS = {
  "discount-calculator": DiscountCalculatorTool,
  "split-bill-calculator": SplitBillCalculatorTool,
  "savings-calculator": SavingsCalculatorTool,
  "loan-calculator": LoanCalculatorTool,
} as const;
