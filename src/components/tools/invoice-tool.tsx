"use client";

import * as React from "react";
import { Download, Plus, ReceiptText, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { EmptyState, Spinner } from "@/components/ui/primitives";
import { downloadBytes } from "@/lib/download";
import { formatBytes } from "@/lib/security/uploads";
import {
  calculateInvoiceTotals,
  formatInvoiceMoney,
  lineTotal,
  type InvoiceLine,
} from "@/modules/premium-tools/finance";
import { buildInvoicePdf } from "@/modules/file-tools/invoice";
import { ErrorAlert, Field } from "./shared";

const CURRENCIES = ["USD", "EUR", "GBP", "CAD", "AUD", "BGN", "RON", "INR", "JPY"];

function todayIso(offsetDays = 0): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function newLine(): InvoiceLine {
  return { id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`, description: "", quantity: 1, unitPrice: 0 };
}

function toNumber(value: string): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function InvoiceTool() {
  const [fromName, setFromName] = React.useState("");
  const [fromDetails, setFromDetails] = React.useState("");
  const [toName, setToName] = React.useState("");
  const [toDetails, setToDetails] = React.useState("");
  const [invoiceNumber, setInvoiceNumber] = React.useState("001");
  const [issueDate, setIssueDate] = React.useState("");
  const [dueDate, setDueDate] = React.useState("");
  const [currency, setCurrency] = React.useState("USD");
  const [tax, setTax] = React.useState("0");
  const [discount, setDiscount] = React.useState("0");
  const [paid, setPaid] = React.useState("0");
  const [notes, setNotes] = React.useState("Thank you for your business. Payment is due by the date shown above.");
  const [items, setItems] = React.useState<InvoiceLine[]>(() => [newLine()]);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [done, setDone] = React.useState<string | null>(null);

  React.useEffect(() => {
    // Dates use the visitor's clock, so they are set after mount to avoid a server/client mismatch.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIssueDate(todayIso(0));
    setDueDate(todayIso(14));
  }, []);

  const taxPercent = Math.min(100, Math.max(0, toNumber(tax)));
  const discountPercent = Math.min(100, Math.max(0, toNumber(discount)));
  const amountPaid = Math.max(0, toNumber(paid));
  const totals = React.useMemo(() => {
    try {
      return { ok: true as const, value: calculateInvoiceTotals(items, taxPercent, { discountPercent, amountPaid }) };
    } catch (err) {
      return { ok: false as const, error: (err as Error).message };
    }
  }, [items, taxPercent, discountPercent, amountPaid]);

  function updateItem(id: string, patch: Partial<InvoiceLine>) {
    setItems((current) => current.map((item) => (item.id === id ? { ...item, ...patch } : item)));
    setDone(null);
  }

  function addItem() {
    setItems((current) => [...current, newLine()]);
  }

  function removeItem(id: string) {
    setItems((current) => current.filter((item) => item.id !== id));
    setDone(null);
  }

  async function download() {
    setBusy(true);
    setError(null);
    setDone(null);
    try {
      const bytes = await buildInvoicePdf({
        fromName,
        fromDetails,
        toName,
        toDetails,
        invoiceNumber,
        issueDate,
        dueDate,
        currency,
        items,
        taxPercent,
        discountPercent,
        amountPaid,
        notes,
      });
      downloadBytes(bytes, `everyday-invoice-${invoiceNumber.replace(/[^a-zA-Z0-9-]/g, "") || "draft"}.pdf`);
      setDone(`Saved the invoice PDF (${formatBytes(bytes.byteLength)}).`);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const summary = totals.ok ? totals.value : null;

  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3 rounded-xl border border-border bg-card p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">From</p>
          <Field label="Your name or business" htmlFor="inv-from-name">
            <Input id="inv-from-name" placeholder="Studio Nova" value={fromName} onChange={(event) => { setFromName(event.target.value); setDone(null); }} />
          </Field>
          <Field label="Details" htmlFor="inv-from-details" hint="Email, address or tax number. One line each.">
            <Textarea id="inv-from-details" className="min-h-20" placeholder={"hello@studionova.co\n12 Market Street\nCity, 1000"} value={fromDetails} onChange={(event) => { setFromDetails(event.target.value); setDone(null); }} />
          </Field>
        </div>
        <div className="space-y-3 rounded-xl border border-border bg-card p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Bill to</p>
          <Field label="Client name" htmlFor="inv-to-name">
            <Input id="inv-to-name" placeholder="Acme Ltd" value={toName} onChange={(event) => { setToName(event.target.value); setDone(null); }} />
          </Field>
          <Field label="Client details" htmlFor="inv-to-details" hint="Email, address or reference. One line each.">
            <Textarea id="inv-to-details" className="min-h-20" placeholder={"billing@acme.com\n5 River Road\nTown, 2000"} value={toDetails} onChange={(event) => { setToDetails(event.target.value); setDone(null); }} />
          </Field>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Field label="Invoice number" htmlFor="inv-number">
          <Input id="inv-number" value={invoiceNumber} onChange={(event) => { setInvoiceNumber(event.target.value); setDone(null); }} />
        </Field>
        <Field label="Issue date" htmlFor="inv-issue">
          <Input id="inv-issue" type="date" value={issueDate} onChange={(event) => { setIssueDate(event.target.value); setDone(null); }} />
        </Field>
        <Field label="Due date" htmlFor="inv-due">
          <Input id="inv-due" type="date" value={dueDate} onChange={(event) => { setDueDate(event.target.value); setDone(null); }} />
        </Field>
        <Field label="Currency" htmlFor="inv-currency" hint="Shown as a three-letter code.">
          <Select id="inv-currency" value={currency} onChange={(event) => { setCurrency(event.target.value); setDone(null); }}>
            {CURRENCIES.map((code) => (
              <option key={code} value={code}>{code}</option>
            ))}
          </Select>
        </Field>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Line items</p>
          <Button variant="outline" size="sm" onClick={addItem}>
            <Plus aria-hidden="true" />
            Add line
          </Button>
        </div>
        {items.length === 0 ? (
          <EmptyState icon={ReceiptText} title="No invoice lines" description="Add a line with the work or product you want to bill." action={<Button size="sm" onClick={addItem}><Plus aria-hidden="true" />Add line</Button>} />
        ) : (
          <ul className="space-y-2">
            {items.map((item, index) => (
              <li key={item.id} className="grid gap-2 rounded-xl border border-border bg-card p-3 sm:grid-cols-[minmax(0,1fr)_88px_120px_112px_40px] sm:items-end">
                <Field label={index === 0 ? "Description" : `Description ${index + 1}`} htmlFor={`inv-desc-${item.id}`}>
                  <Input
                    id={`inv-desc-${item.id}`}
                    placeholder="Website design"
                    value={item.description}
                    onChange={(event) => updateItem(item.id, { description: event.target.value })}
                  />
                </Field>
                <Field label="Qty" htmlFor={`inv-qty-${item.id}`}>
                  <Input
                    id={`inv-qty-${item.id}`}
                    type="number"
                    min={0}
                    step="any"
                    inputMode="decimal"
                    value={item.quantity}
                    onChange={(event) => updateItem(item.id, { quantity: toNumber(event.target.value) })}
                  />
                </Field>
                <Field label="Rate" htmlFor={`inv-rate-${item.id}`}>
                  <Input
                    id={`inv-rate-${item.id}`}
                    type="number"
                    min={0}
                    step="0.01"
                    inputMode="decimal"
                    value={item.unitPrice}
                    onChange={(event) => updateItem(item.id, { unitPrice: toNumber(event.target.value) })}
                  />
                </Field>
                <div className="flex h-9 items-center justify-end rounded-lg border border-border bg-muted/40 px-3 font-mono text-xs tabular-nums sm:justify-end">
                  {formatInvoiceMoney(lineTotal(item), currency)}
                </div>
                <Button variant="ghost" size="icon" onClick={() => removeItem(item.id)} aria-label={`Remove line ${index + 1}`} className="justify-self-end">
                  <Trash2 aria-hidden="true" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_260px]">
        <div className="space-y-3">
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Tax (%)" htmlFor="inv-tax">
              <Input id="inv-tax" type="number" min={0} max={100} step="0.1" inputMode="decimal" value={tax} onChange={(event) => { setTax(event.target.value); setDone(null); }} />
            </Field>
            <Field label="Discount (%)" htmlFor="inv-discount" hint="Off the subtotal">
              <Input id="inv-discount" type="number" min={0} max={100} step="0.1" inputMode="decimal" value={discount} onChange={(event) => { setDiscount(event.target.value); setDone(null); }} />
            </Field>
            <Field label={`Already paid (${currency})`} htmlFor="inv-paid" hint="Deposit or part payment">
              <Input id="inv-paid" type="number" min={0} step="0.01" inputMode="decimal" value={paid} onChange={(event) => { setPaid(event.target.value); setDone(null); }} />
            </Field>
          </div>
          <Field label="Notes" htmlFor="inv-notes" hint="Shown at the bottom of the invoice. Leave empty to hide it.">
            <Textarea id="inv-notes" className="min-h-20" value={notes} onChange={(event) => { setNotes(event.target.value); setDone(null); }} />
          </Field>
        </div>
        <div className="rounded-xl border border-primary/30 bg-accent p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-accent-foreground">Invoice total</p>
          {!totals.ok ? <ErrorAlert message={totals.error} /> : summary ? (
            <dl className="mt-2 space-y-1.5 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Subtotal</dt>
                <dd className="font-mono text-xs tabular-nums">{formatInvoiceMoney(summary.subtotal, currency)}</dd>
              </div>
              {summary.discountAmount > 0 ? (
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Discount ({discountPercent}%)</dt>
                  <dd className="font-mono text-xs tabular-nums">-{formatInvoiceMoney(summary.discountAmount, currency)}</dd>
                </div>
              ) : null}
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Tax ({taxPercent}%)</dt>
                <dd className="font-mono text-xs tabular-nums">{formatInvoiceMoney(summary.taxAmount, currency)}</dd>
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-border pt-2">
                <dt className="font-semibold">Total</dt>
                <dd className="font-mono text-base font-semibold tabular-nums text-primary">{formatInvoiceMoney(summary.total, currency)}</dd>
              </div>
              {summary.amountPaid > 0 ? (
                <>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-muted-foreground">Already paid</dt>
                    <dd className="font-mono text-xs tabular-nums">-{formatInvoiceMoney(summary.amountPaid, currency)}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3 border-t border-border pt-2">
                    <dt className="font-semibold">Balance due</dt>
                    <dd className="font-mono text-sm font-semibold tabular-nums">{formatInvoiceMoney(summary.balanceDue, currency)}</dd>
                  </div>
                </>
              ) : null}
            </dl>
          ) : null}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={download} disabled={busy}>
          {busy ? <Spinner /> : <Download aria-hidden="true" />}
          {busy ? "Building PDF…" : "Download invoice PDF"}
        </Button>
        <span className="text-xs text-muted-foreground">The PDF is built on your device. Nothing is sent to a server.</span>
      </div>
      <ErrorAlert message={error} />
      {done ? <div className="rounded-lg border border-success/30 bg-success/10 p-3 text-sm" role="status">{done}</div> : null}
    </div>
  );
}
