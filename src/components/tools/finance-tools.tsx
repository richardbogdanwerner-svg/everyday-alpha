"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";
import { calculateDiscount, savingsProjection, splitBill } from "@/modules/calculators/logic";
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

export const FINANCE_TOOLS = {
  "discount-calculator": DiscountCalculatorTool,
  "split-bill-calculator": SplitBillCalculatorTool,
  "savings-calculator": SavingsCalculatorTool,
} as const;
