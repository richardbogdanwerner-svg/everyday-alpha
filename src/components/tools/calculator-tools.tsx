"use client";

import * as React from "react";
import { ArrowLeftRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { formatNumber } from "@/lib/download";
import {
  calculateAge,
  computeStatistics,
  convertUnit,
  evaluateExpression,
  parseNumberList,
  percentChange,
  percentOf,
  UNIT_CATEGORIES,
  whatPercent,
} from "@/modules/calculators/logic";
import { ErrorAlert, Field, Stat } from "./shared";

export function PercentageCalculatorTool() {
  const [mode, setMode] = React.useState<"of" | "what" | "change">("of");
  const [a, setA] = React.useState("150");
  const [b, setB] = React.useState("20");

  const labels: Record<typeof mode, [string, string]> = {
    of: ["Value", "Percent (%)"],
    what: ["Part", "Whole"],
    change: ["From", "To"],
  };

  const result = React.useMemo(() => {
    const x = Number(a);
    const y = Number(b);
    if (a.trim() === "" || b.trim() === "" || !Number.isFinite(x) || !Number.isFinite(y)) return null;
    try {
      if (mode === "of") return { value: `${formatNumber(percentOf(x, y))}`, formula: `${y}% of ${x} = ${x} × ${y} ÷ 100` };
      if (mode === "what") return { value: `${formatNumber(whatPercent(x, y))}%`, formula: `${x} is what percent of ${y}? = (${x} ÷ ${y}) × 100` };
      const change = percentChange(x, y);
      return { value: `${change >= 0 ? "+" : ""}${formatNumber(change)}%`, formula: `(${y} − ${x}) ÷ |${x}| × 100` };
    } catch (error) {
      return { error: (error as Error).message };
    }
  }, [a, b, mode]);

  return (
    <div className="space-y-4">
      <Field label="Calculation" htmlFor="pct-mode">
        <Select id="pct-mode" value={mode} onChange={(event) => setMode(event.target.value as typeof mode)}>
          <option value="of">What is X% of Y?</option>
          <option value="what">X is what percent of Y?</option>
          <option value="change">Percentage change from X to Y</option>
        </Select>
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={labels[mode][0]} htmlFor="pct-a">
          <Input id="pct-a" type="number" inputMode="decimal" value={a} onChange={(event) => setA(event.target.value)} />
        </Field>
        <Field label={labels[mode][1]} htmlFor="pct-b">
          <Input id="pct-b" type="number" inputMode="decimal" value={b} onChange={(event) => setB(event.target.value)} />
        </Field>
      </div>
      {result && "error" in result ? <ErrorAlert message={result.error} /> : null}
      {result && !("error" in result) ? (
        <div className="rounded-xl border border-border bg-card p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Answer</p>
          <p className="mt-1 text-3xl font-semibold tabular-nums tracking-tight text-primary">{result.value}</p>
          <p className="mt-2 font-mono text-xs text-muted-foreground">{result.formula}</p>
        </div>
      ) : null}
    </div>
  );
}

function parseDateInput(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
  return date;
}

function todayUtc(): Date {
  const now = new Date();
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
}

export function AgeCalculatorTool() {
  const [birth, setBirth] = React.useState("");
  const [reference, setReference] = React.useState("");

  const result = React.useMemo(() => {
    const birthDate = parseDateInput(birth);
    if (!birthDate) return null;
    const refDate = reference ? parseDateInput(reference) : todayUtc();
    if (!refDate) return { error: "Reference date is not valid." } as const;
    try {
      return { age: calculateAge(birthDate, refDate) } as const;
    } catch (error) {
      return { error: (error as Error).message } as const;
    }
  }, [birth, reference]);

  const age = result && "age" in result ? result.age : null;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Date of birth" htmlFor="age-birth">
          <Input id="age-birth" type="date" value={birth} max={reference || undefined} onChange={(event) => setBirth(event.target.value)} />
        </Field>
        <Field label="Age at date (optional)" htmlFor="age-ref" hint="Leave empty to use today.">
          <Input id="age-ref" type="date" value={reference} onChange={(event) => setReference(event.target.value)} />
        </Field>
      </div>
      {result && "error" in result ? <ErrorAlert message={result.error} /> : null}
      {age ? (
        <>
          <div className="grid grid-cols-3 gap-3">
            <Stat label="Years" value={age.years} accent />
            <Stat label="Months" value={age.months} />
            <Stat label="Days" value={age.days} />
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <Stat label="Total days" value={age.totalDays.toLocaleString()} />
            <Stat label="Total weeks" value={age.totalWeeks.toLocaleString()} />
            <Stat label="Next birthday in" value={`${age.daysUntilNextBirthday} days`} hint={age.nextBirthday.toLocaleDateString(undefined, { timeZone: "UTC", dateStyle: "medium" })} />
          </div>
        </>
      ) : !result ? (
        <p className="text-sm text-muted-foreground">Pick a date of birth to calculate the exact age.</p>
      ) : null}
    </div>
  );
}

export function UnitConverterTool() {
  const [categoryId, setCategoryId] = React.useState("length");
  const [fromUnit, setFromUnit] = React.useState("km");
  const [toUnit, setToUnit] = React.useState("mi");
  const [value, setValue] = React.useState("1");

  const category = UNIT_CATEGORIES.find((c) => c.id === categoryId) ?? UNIT_CATEGORIES[0]!;

  function changeCategory(nextId: string) {
    const next = UNIT_CATEGORIES.find((c) => c.id === nextId) ?? UNIT_CATEGORIES[0]!;
    setCategoryId(next.id);
    setFromUnit(next.units[0]?.id ?? "");
    setToUnit(next.units[1]?.id ?? next.units[0]?.id ?? "");
  }

  const result = React.useMemo(() => {
    const num = Number(value);
    if (value.trim() === "" || !Number.isFinite(num)) return { error: "Enter a valid number." } as const;
    try {
      return { output: convertUnit(categoryId, fromUnit, toUnit, num) } as const;
    } catch (error) {
      return { error: (error as Error).message } as const;
    }
  }, [categoryId, fromUnit, toUnit, value]);

  return (
    <div className="space-y-4">
      <Field label="Category" htmlFor="unit-category">
        <Select id="unit-category" value={categoryId} onChange={(event) => changeCategory(event.target.value)}>
          {UNIT_CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>{c.label}</option>
          ))}
        </Select>
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="From" htmlFor="unit-from">
          <Select id="unit-from" value={fromUnit} onChange={(event) => setFromUnit(event.target.value)}>
            {category.units.map((u) => (
              <option key={u.id} value={u.id}>{u.label}</option>
            ))}
          </Select>
        </Field>
        <Field label="To" htmlFor="unit-to">
          <Select id="unit-to" value={toUnit} onChange={(event) => setToUnit(event.target.value)}>
            {category.units.map((u) => (
              <option key={u.id} value={u.id}>{u.label}</option>
            ))}
          </Select>
        </Field>
      </div>
      <Field label="Value" htmlFor="unit-value">
        <Input id="unit-value" type="number" inputMode="decimal" value={value} onChange={(event) => setValue(event.target.value)} />
      </Field>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setFromUnit(toUnit);
            setToUnit(fromUnit);
          }}
        >
          <ArrowLeftRight aria-hidden="true" />
          Swap units
        </Button>
      </div>
      {result && "error" in result ? <ErrorAlert message={result.error} /> : null}
      {result && "output" in result ? (
        <div className="rounded-xl border border-border bg-card p-5" role="status">
          <p className="text-sm text-muted-foreground">
            {formatNumber(Number(value))} {category.units.find((u) => u.id === fromUnit)?.label}
          </p>
          <p className="mt-1 text-3xl font-semibold tabular-nums tracking-tight text-primary">
            {formatNumber(Number(result.output))} <span className="text-lg font-medium text-foreground">{category.units.find((u) => u.id === toUnit)?.label}</span>
          </p>
        </div>
      ) : null}
    </div>
  );
}

const PAD_KEYS: { label: string; insert: string; aria?: string }[][] = [
  [{ label: "7", insert: "7" }, { label: "8", insert: "8" }, { label: "9", insert: "9" }, { label: "÷", insert: "/", aria: "Divide" }],
  [{ label: "4", insert: "4" }, { label: "5", insert: "5" }, { label: "6", insert: "6" }, { label: "×", insert: "*", aria: "Multiply" }],
  [{ label: "1", insert: "1" }, { label: "2", insert: "2" }, { label: "3", insert: "3" }, { label: "−", insert: "-", aria: "Subtract" }],
  [{ label: "0", insert: "0" }, { label: ".", insert: "." }, { label: "(", insert: "(" }, { label: ")", insert: ")" }, { label: "+", insert: "+" }],
];

const FN_KEYS: { label: string; insert: string }[] = [
  { label: "sin", insert: "sin(" },
  { label: "cos", insert: "cos(" },
  { label: "tan", insert: "tan(" },
  { label: "√", insert: "sqrt(" },
  { label: "ln", insert: "ln(" },
  { label: "log", insert: "log(" },
  { label: "^", insert: "^" },
  { label: "!", insert: "!" },
  { label: "π", insert: "pi" },
  { label: "e", insert: "e" },
];

export function ScientificCalculatorTool() {
  const [expression, setExpression] = React.useState("");
  const [angleMode, setAngleMode] = React.useState<"deg" | "rad">("deg");
  const [result, setResult] = React.useState<string>("");
  const [error, setError] = React.useState<string | null>(null);
  const [history, setHistory] = React.useState<{ expression: string; result: string }[]>([]);

  function evaluate() {
    if (!expression.trim()) return;
    try {
      const value = evaluateExpression(expression, { angleMode });
      const formatted = formatNumber(value, 12);
      setResult(formatted);
      setError(null);
      setHistory((h) => [{ expression, result: formatted }, ...h].slice(0, 6));
    } catch (err) {
      setError((err as Error).message);
      setResult("");
    }
  }

  function backspace() {
    setExpression((e) => e.slice(0, -1));
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <Field label="Expression" htmlFor="calc-expression" className="min-w-64 flex-1">
          <Input
            id="calc-expression"
            className="h-11 font-mono text-base"
            placeholder="2^10 + sqrt(144)"
            value={expression}
            onChange={(event) => setExpression(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                evaluate();
              }
            }}
            spellCheck={false}
            autoComplete="off"
          />
        </Field>
        <div className="inline-flex rounded-lg border border-border bg-card p-1" role="group" aria-label="Angle mode">
          {(["deg", "rad"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              aria-pressed={angleMode === mode}
              onClick={() => setAngleMode(mode)}
              className={`rounded-md px-3 py-1.5 text-sm font-medium uppercase transition-colors ${angleMode === mode ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-[1fr_auto]">
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {FN_KEYS.map((key) => (
              <Button key={key.label} size="sm" variant="outline" className="font-mono" onClick={() => setExpression((e) => e + key.insert)}>
                {key.label}
              </Button>
            ))}
          </div>
          <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-5">
            {PAD_KEYS.flat().map((key, index) => (
              <Button
                key={`${key.label}-${index}`}
                variant={key.insert === "+" || key.insert === "-" || key.insert === "*" || key.insert === "/" ? "secondary" : "outline"}
                className={key.insert === "+" ? "col-span-2 sm:col-span-1" : ""}
                aria-label={key.aria ?? key.label}
                onClick={() => setExpression((e) => e + key.insert)}
              >
                {key.label}
              </Button>
            ))}
            <Button variant="outline" onClick={backspace}>⌫</Button>
            <Button variant="ghost" onClick={() => { setExpression(""); setResult(""); setError(null); }}>C</Button>
            <Button onClick={evaluate} className="col-span-2">=</Button>
          </div>
        </div>

        <div className="min-w-56 rounded-xl border border-border bg-card p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Result</p>
          <p className="mt-1 min-h-9 break-all font-mono text-2xl font-semibold text-primary" aria-live="polite">{result || "—"}</p>
          {error ? <div className="mt-3"><ErrorAlert message={error} /></div> : null}
          {history.length > 0 ? (
            <div className="mt-4 border-t border-border pt-3">
              <p className="mb-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground">History</p>
              <ul className="space-y-1 text-xs">
                {history.map((item, i) => (
                  <li key={i} className="flex justify-between gap-2 font-mono">
                    <button type="button" className="truncate text-muted-foreground hover:text-foreground" onClick={() => setExpression(item.expression)} title="Use this expression again">
                      {item.expression}
                    </button>
                    <span className="shrink-0">= {item.result}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </div>
      <p className="text-xs leading-relaxed text-muted-foreground">
        Supported: + − × ÷ % ^, parentheses, factorial (!), sin, cos, tan, asin, acos, atan, sqrt, cbrt, ln, log, log2, abs, exp, round, floor, ceil, and constants pi, e, tau. Press Enter to calculate.
      </p>
    </div>
  );
}

const STAT_LABELS: { key: keyof ReturnType<typeof computeStatistics>; label: string; render?: (value: number[] | number) => string }[] = [
  { key: "count", label: "Count" },
  { key: "sum", label: "Sum" },
  { key: "mean", label: "Mean" },
  { key: "median", label: "Median" },
  { key: "mode", label: "Mode", render: (v) => ((Array.isArray(v) && v.length ? v.join(", ") : "No mode")) },
  { key: "min", label: "Minimum" },
  { key: "max", label: "Maximum" },
  { key: "range", label: "Range" },
  { key: "variance", label: "Sample variance" },
  { key: "sampleStdDev", label: "Sample std. dev." },
  { key: "populationStdDev", label: "Population std. dev." },
  { key: "q1", label: "Q1 (25%)" },
  { key: "q3", label: "Q3 (75%)" },
];

export function StatisticsCalculatorTool() {
  const [input, setInput] = React.useState("12, 15, 15, 18, 21, 24, 30");

  const result = React.useMemo(() => {
    if (!input.trim()) return null;
    try {
      const values = parseNumberList(input);
      return { stats: computeStatistics(values) } as const;
    } catch (error) {
      return { error: (error as Error).message } as const;
    }
  }, [input]);

  const stats = result && "stats" in result ? result.stats : null;

  return (
    <div className="space-y-4">
      <Field label="Numbers" htmlFor="stats-input" hint="Separate numbers with spaces, commas, or new lines. The sample standard deviation uses n − 1.">
        <Textarea
          id="stats-input"
          className="min-h-24 font-mono text-sm"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="10, 20, 30, 40"
          spellCheck={false}
        />
      </Field>
      {result && "error" in result ? <ErrorAlert message={result.error} /> : null}
      {stats ? (
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {STAT_LABELS.map(({ key, label, render }) => {
            const value = stats[key];
            return (
              <div key={key} className="rounded-xl border border-border bg-card p-3.5">
                <dt className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</dt>
                <dd className="mt-1 break-words text-lg font-semibold tabular-nums">
                  {render ? render(value) : formatNumber(value as number, 6)}
                </dd>
              </div>
            );
          })}
        </dl>
      ) : null}
    </div>
  );
}

const DATA_UNITS = UNIT_CATEGORIES.find((c) => c.id === "data")!.units;

export function DataStorageConverterTool() {
  const [value, setValue] = React.useState("1");
  const [fromUnit, setFromUnit] = React.useState("gb");

  const bytes = React.useMemo(() => {
    const num = Number(value);
    if (value.trim() === "" || !Number.isFinite(num)) return null;
    try {
      return convertUnit("data", fromUnit, "b", num);
    } catch {
      return null;
    }
  }, [value, fromUnit]);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-[1fr_1fr]">
        <Field label="Value" htmlFor="data-value">
          <Input id="data-value" type="number" inputMode="decimal" value={value} onChange={(event) => setValue(event.target.value)} />
        </Field>
        <Field label="Unit" htmlFor="data-unit">
          <Select id="data-unit" value={fromUnit} onChange={(event) => setFromUnit(event.target.value)}>
            {DATA_UNITS.map((u) => <option key={u.id} value={u.id}>{u.label}</option>)}
          </Select>
        </Field>
      </div>
      {bytes === null ? (
        <ErrorAlert message="Enter a valid number." />
      ) : (
        <div className="overflow-hidden rounded-xl border border-border">
          <table className="w-full text-sm">
            <caption className="sr-only">Equivalent data storage values</caption>
            <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
              <tr>
                <th className="px-4 py-2 font-medium">Unit</th>
                <th className="px-4 py-2 font-medium">Value</th>
              </tr>
            </thead>
            <tbody>
              {DATA_UNITS.map((u) => {
                const converted = bytes / u.factor;
                const isSource = u.id === fromUnit;
                return (
                  <tr key={u.id} className={`border-t border-border ${isSource ? "bg-accent/50" : ""}`}>
                    <td className="px-4 py-2 text-muted-foreground">{u.label}</td>
                    <td className="px-4 py-2 font-mono text-xs tabular-nums">{formatNumber(converted, 8)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <p className="text-xs text-muted-foreground">Decimal units (KB, MB, GB) use 1,000; binary units (KiB, MiB, GiB) use 1,024.</p>
    </div>
  );
}

export const CALCULATOR_TOOLS = {
  "percentage-calculator": PercentageCalculatorTool,
  "age-calculator": AgeCalculatorTool,
  "unit-converter": UnitConverterTool,
  "scientific-calculator": ScientificCalculatorTool,
  "statistics-calculator": StatisticsCalculatorTool,
  "data-storage-converter": DataStorageConverterTool,
} as const;

