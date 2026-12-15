"use client";

import * as React from "react";
import { Dices, RefreshCw, Shuffle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  DEFAULT_PASSWORD_OPTIONS,
  generatePassword,
  passwordStrength,
  pickRandom,
  randomIntegers,
  type PasswordOptions,
} from "@/modules/personal-tools/logic";
import { ErrorAlert, Field, OptionCheckbox, OutputBox } from "./shared";

const STRENGTH_COLORS = ["bg-destructive", "bg-destructive", "bg-warning", "bg-success", "bg-success"];

export function PasswordGeneratorTool() {
  const [options, setOptions] = React.useState<PasswordOptions>(DEFAULT_PASSWORD_OPTIONS);
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    try {
      // Generate after mount so a secure random value is never rendered on the server.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPassword(generatePassword(options));
      setError(null);
    } catch (err) {
      setPassword("");
      setError((err as Error).message);
    }
  }, [options]);

  const strength = password ? passwordStrength(password) : null;
  const update = (patch: Partial<PasswordOptions>) => setOptions((current) => ({ ...current, ...patch }));

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-border bg-card p-4">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Generated password</p>
        <p className="mt-2 min-h-9 break-all font-mono text-xl font-semibold tracking-tight" aria-live="polite" data-testid="generated-password">
          {password || "—"}
        </p>
        <div className="mt-3 flex items-center gap-2">
          <OutputBox value={password} label="Copy or save" tool="password-generator" toolName="Password Generator" maxHeight="max-h-16" />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Field label={`Length: ${options.length} characters`} htmlFor="password-length" className="min-w-64 flex-1">
          <input
            id="password-length"
            type="range"
            min={8}
            max={64}
            value={options.length}
            onChange={(event) => update({ length: Number(event.target.value) })}
            className="h-9 w-full accent-[var(--primary)]"
          />
        </Field>
        <Button onClick={() => update({ ...options })} variant="outline">
          <RefreshCw aria-hidden="true" />
          Generate new
        </Button>
      </div>

      <fieldset className="flex flex-wrap gap-x-6 gap-y-2 rounded-lg border border-border p-3">
        <legend className="px-1 text-xs font-medium text-muted-foreground">Character types</legend>
        <OptionCheckbox label="Lowercase (a–z)" checked={options.lowercase} onChange={(v) => update({ lowercase: v })} />
        <OptionCheckbox label="Uppercase (A–Z)" checked={options.uppercase} onChange={(v) => update({ uppercase: v })} />
        <OptionCheckbox label="Numbers (0–9)" checked={options.numbers} onChange={(v) => update({ numbers: v })} />
        <OptionCheckbox label="Symbols (!@#$…)" checked={options.symbols} onChange={(v) => update({ symbols: v })} />
        <OptionCheckbox label="Exclude look-alikes (l, 1, O, 0)" checked={options.excludeAmbiguous} onChange={(v) => update({ excludeAmbiguous: v })} />
      </fieldset>

      <ErrorAlert message={error} />

      {strength ? (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium">Strength: {strength.label}</span>
            <span className="text-xs text-muted-foreground">≈ {strength.entropyBits} bits of entropy</span>
          </div>
          <div className="grid grid-cols-5 gap-1.5" aria-hidden="true">
            {[0, 1, 2, 3, 4].map((index) => (
              <div key={index} className={cn("h-1.5 rounded-full", index <= strength.score ? STRENGTH_COLORS[strength.score] : "bg-muted")} />
            ))}
          </div>
          {strength.suggestions.length > 0 ? (
            <ul className="list-disc pl-5 text-xs text-muted-foreground">
              {strength.suggestions.map((suggestion) => <li key={suggestion}>{suggestion}</li>)}
            </ul>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export function RandomNumberGeneratorTool() {
  const [min, setMin] = React.useState("1");
  const [max, setMax] = React.useState("100");
  const [count, setCount] = React.useState("1");
  const [unique, setUnique] = React.useState(true);
  const [values, setValues] = React.useState<number[]>([]);
  const [error, setError] = React.useState<string | null>(null);

  function generate() {
    try {
      const result = randomIntegers(Number(count), Number(min), Number(max), unique);
      setValues(result);
      setError(null);
    } catch (err) {
      setError((err as Error).message);
      setValues([]);
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Minimum" htmlFor="rand-min">
          <Input id="rand-min" type="number" step={1} value={min} onChange={(event) => setMin(event.target.value)} />
        </Field>
        <Field label="Maximum" htmlFor="rand-max">
          <Input id="rand-max" type="number" step={1} value={max} onChange={(event) => setMax(event.target.value)} />
        </Field>
        <Field label="How many?" htmlFor="rand-count" hint="1 to 1,000">
          <Input id="rand-count" type="number" min={1} max={1000} step={1} value={count} onChange={(event) => setCount(event.target.value)} />
        </Field>
      </div>
      <OptionCheckbox label="Unique numbers only (no repeats)" checked={unique} onChange={setUnique} />
      <Button onClick={generate}><Dices aria-hidden="true" />Generate numbers</Button>
      <ErrorAlert message={error} />
      {values.length > 0 ? (
        <>
          {values.length <= 8 ? (
            <div className="flex flex-wrap gap-2" aria-live="polite">
              {values.map((value, index) => (
                <span key={`${value}-${index}`} className="rounded-xl border border-primary/30 bg-primary/10 px-4 py-2 font-mono text-2xl font-semibold tabular-nums text-primary">{value}</span>
              ))}
            </div>
          ) : null}
          <OutputBox value={values.join(", ")} label={`Result · ${values.length} numbers`} tool="random-number-generator" toolName="Random Number Generator" mono />
        </>
      ) : (
        <p className="text-sm text-muted-foreground">Click Generate numbers. Every result uses the browser&apos;s secure random generator.</p>
      )}
    </div>
  );
}

export function RandomDecisionPickerTool() {
  const [input, setInput] = React.useState("Pizza\nSushi\nTacos\nSalad");
  const [result, setResult] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const options = input.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);

  function pick() {
    try {
      setResult(pickRandom(options));
      setError(null);
    } catch (err) {
      setError((err as Error).message);
      setResult(null);
    }
  }

  return (
    <div className="space-y-4">
      <Field label="Options (one per line)" htmlFor="decision-options" hint={`${options.length} ${options.length === 1 ? "option" : "options"}`}>
        <Textarea id="decision-options" className="min-h-36" value={input} onChange={(event) => setInput(event.target.value)} />
      </Field>
      <Button onClick={pick}><Shuffle aria-hidden="true" />Pick one</Button>
      <ErrorAlert message={error} />
      {result ? (
        <div className="rounded-xl border border-primary/30 bg-accent p-6 text-center" role="status" aria-live="polite">
          <p className="text-xs font-medium uppercase tracking-wider text-accent-foreground">The pick is</p>
          <p className="mt-1 break-words text-3xl font-semibold tracking-tight text-foreground">{result}</p>
        </div>
      ) : null}
    </div>
  );
}

export const PERSONAL_TOOLS = {
  "password-generator": PasswordGeneratorTool,
  "random-number-generator": RandomNumberGeneratorTool,
  "random-decision-picker": RandomDecisionPickerTool,
} as const;
