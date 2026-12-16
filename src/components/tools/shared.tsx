"use client";

import * as React from "react";
import { Check, Download, Save } from "lucide-react";
import { cn } from "@/lib/utils";
import { Alert, CopyButton } from "@/components/ui/primitives";
import { Button } from "@/components/ui/button";
import { useWorkspace } from "@/features/workspace/store";
import { downloadText } from "@/lib/download";

export function Field({
  label,
  htmlFor,
  hint,
  children,
  className,
}: {
  label: string;
  htmlFor?: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={htmlFor} className="text-sm font-medium text-foreground">
        {label}
      </label>
      {children}
      {hint ? <p className="text-xs leading-relaxed text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

export function ErrorAlert({ message }: { message: string | null | undefined }) {
  if (!message) return null;
  return <Alert variant="error">{message}</Alert>;
}

export function Stat({
  label,
  value,
  hint,
  accent = false,
}: {
  label: string;
  value: React.ReactNode;
  hint?: string;
  accent?: boolean;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className={cn("mt-1 text-2xl font-semibold tabular-nums tracking-tight", accent && "text-primary")}>{value}</p>
      {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

export function OptionCheckbox({
  label,
  checked,
  onChange,
  id,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  id?: string;
}) {
  const generatedId = React.useId();
  const inputId = id ?? generatedId;
  return (
    <label htmlFor={inputId} className="inline-flex cursor-pointer select-none items-center gap-2 text-sm">
      <input
        id={inputId}
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="size-4 accent-[var(--primary)]"
      />
      <span>{label}</span>
    </label>
  );
}

export function SaveOutputButton({
  tool,
  title,
  value,
  disabled,
}: {
  tool: string;
  title: string;
  value: string;
  disabled?: boolean;
}) {
  const { saveOutput } = useWorkspace();
  const [saved, setSaved] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  return (
    <Button
      type="button"
      size="sm"
      variant="ghost"
      disabled={disabled || !value}
      onClick={() => {
        saveOutput(tool, title, value);
        setSaved(true);
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(() => setSaved(false), 1600);
      }}
      title="Save to workspace"
    >
      {saved ? <Check aria-hidden="true" className="text-success" /> : <Save aria-hidden="true" />}
      <span>{saved ? "Saved" : "Save"}</span>
    </Button>
  );
}

export function OutputBox({
  value,
  label = "Result",
  filename,
  mime,
  tool,
  toolName,
  saveTitle,
  mono = false,
  plain = false,
  maxHeight = "max-h-96",
  emptyText = "The result will appear here.",
}: {
  value: string;
  label?: string;
  filename?: string;
  mime?: string;
  tool: string;
  toolName: string;
  saveTitle?: string;
  mono?: boolean;
  /** When true the output is rendered as a plain text block (no <pre> line formatting). */
  plain?: boolean;
  maxHeight?: string;
  emptyText?: string;
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/40 px-3 py-2">
        <span className="px-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</span>
        <div className="flex flex-wrap items-center gap-1">
          <SaveOutputButton tool={tool} title={saveTitle ?? `${toolName} result`} value={value} disabled={!value} />
          {filename ? (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              disabled={!value}
              onClick={() => downloadText(value, filename, mime)}
              title={`Download ${filename}`}
            >
              <Download aria-hidden="true" />
              <span>Download</span>
            </Button>
          ) : null}
          <CopyButton value={value} size="sm" variant="ghost" />
        </div>
      </div>
      {value ? (
        <pre
          role="region"
          aria-label={label}
          tabIndex={0}
          className={cn(
            "overflow-auto whitespace-pre-wrap break-words p-4 text-sm leading-relaxed",
            mono && "font-mono text-[13px]",
            plain && "whitespace-pre-wrap",
            maxHeight,
          )}
        >
          {value}
        </pre>
      ) : (
        <p className={cn("p-4 text-sm text-muted-foreground", maxHeight)}>{emptyText}</p>
      )}
    </div>
  );
}
