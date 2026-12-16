"use client";

import * as React from "react";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, Textarea } from "@/components/ui/input";
import { Alert } from "@/components/ui/primitives";
import { AI_TOOL_OPTIONS, type AiToolSlug } from "@/modules/ai-tools/prompts";
import { ErrorAlert, Field, OutputBox } from "./shared";

const MAX_INPUT_CHARS = 12_000;

interface AiToolResult {
  output?: string;
  usage?: { totalTokens?: number; credits?: number };
  error?: string;
}

export function AiUtilityTool({ slug, toolName }: { slug: string; toolName: string }) {
  const aiSlug = slug as AiToolSlug;
  const optionDefs = AI_TOOL_OPTIONS[aiSlug];
  const [input, setInput] = React.useState("");
  const [options, setOptions] = React.useState<Record<string, string>>(() =>
    Object.fromEntries(optionDefs.map((option) => [option.key, option.defaultValue])),
  );
  const [output, setOutput] = React.useState("");
  const [usage, setUsage] = React.useState<{ totalTokens?: number; credits?: number } | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  async function run() {
    if (!input.trim()) {
      setError("Enter some text first.");
      return;
    }
    setBusy(true);
    setError(null);
    setOutput("");
    setUsage(null);
    try {
      const response = await fetch("/api/ai/tool", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tool: slug, input, options }),
      });
      const data = (await response.json().catch(() => ({}))) as AiToolResult;
      if (!response.ok) {
        setError(data.error ?? `The request failed (HTTP ${response.status}). Try again in a moment.`);
        return;
      }
      if (typeof data.output !== "string" || data.output.length === 0) {
        setError("The AI service returned nothing. Try again in a moment.");
        return;
      }
      setOutput(data.output);
      setUsage(data.usage ?? null);
    } catch {
      setError("Could not reach the AI service. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <Alert variant="info">
        AI results can be wrong or incomplete. Review important facts before you use them. Do not include passwords, private keys or other secrets.
      </Alert>
      <Field
        label="Your text"
        htmlFor={`ai-input-${slug}`}
        hint={`${input.length.toLocaleString()} / ${MAX_INPUT_CHARS.toLocaleString()} characters`}
      >
        <Textarea
          id={`ai-input-${slug}`}
          className="min-h-44 text-base"
          maxLength={MAX_INPUT_CHARS}
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Paste or type the text you want the AI to work on…"
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        {optionDefs.map((option) => (
          <Field key={option.key} label={option.label} htmlFor={`ai-${slug}-${option.key}`}>
            <Select
              id={`ai-${slug}-${option.key}`}
              value={options[option.key] ?? option.defaultValue}
              onChange={(event) => setOptions((current) => ({ ...current, [option.key]: event.target.value }))}
            >
              {option.values.map((value) => (
                <option key={value.value} value={value.value}>{value.label}</option>
              ))}
            </Select>
          </Field>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={run} disabled={busy || !input.trim()}>
          <Sparkles aria-hidden="true" />
          {busy ? "Working…" : "Run AI tool"}
        </Button>
        <span className="text-xs text-muted-foreground">Uses plan credits · not available in the apps</span>
        {usage?.credits !== undefined ? (
          <span className="text-xs text-muted-foreground">Used {usage.credits} {usage.credits === 1 ? "credit" : "credits"}{usage.totalTokens ? ` · ${usage.totalTokens} tokens` : ""}</span>
        ) : null}
      </div>
      <ErrorAlert message={error} />
      {output ? (
        <OutputBox
          value={output}
          label="AI result"
          tool={slug}
          toolName={toolName}
          saveTitle={`${toolName} result`}
          maxHeight="max-h-[32rem]"
        />
      ) : null}
    </div>
  );
}

export const AI_TOOLS = {
  "ai-summarizer": AiUtilityTool,
  "ai-translator": AiUtilityTool,
  "ai-email-writer": AiUtilityTool,
  "ai-content-rewriter": AiUtilityTool,
} as const;
