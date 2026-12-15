"use client";

import * as React from "react";
import { RefreshCw, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Alert, CopyButton } from "@/components/ui/primitives";
import {
  formatJson,
  minifyJson,
  encodeBase64,
  decodeBase64,
  encodeUrlComponent,
  decodeUrlComponent,
  decodeJwt,
  parseTimestampInput,
  timestampToInfo,
  runRegex,
  generateUuids,
  hashText,
  formatXml,
  minifyXml,
  csvToJson,
  jsonToCsv,
  convertBase,
  parseUrl,
  type HashAlgorithm,
  type NumberBase,
} from "@/modules/developer-tools/logic";
import { ErrorAlert, Field, OptionCheckbox, OutputBox } from "./shared";

const SAMPLE_JSON = '{"name":"EVERYDAY","features":["tools","workspace","ai"],"plan":{"free":true,"pro":true}}';

export function JsonFormatterTool() {
  const [input, setInput] = React.useState("");
  const [indent, setIndent] = React.useState(2);
  const [output, setOutput] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);

  function run(mode: "format" | "minify") {
    const result = mode === "format" ? formatJson(input, indent) : minifyJson(input);
    if (result.ok) {
      setOutput(result.output);
      setError(null);
    } else {
      setOutput("");
      setError(result.error);
    }
  }

  return (
    <div className="space-y-4">
      <Textarea
        aria-label="JSON input"
        placeholder={SAMPLE_JSON}
        className="min-h-44 font-mono text-xs"
        value={input}
        onChange={(event) => {
          setInput(event.target.value);
          setOutput("");
          setError(null);
        }}
        spellCheck={false}
      />
      <div className="flex flex-wrap items-end gap-3">
        <Button onClick={() => run("format")}>Format JSON</Button>
        <Button variant="outline" onClick={() => run("minify")}>
          Minify
        </Button>
        <Field label="Indent" htmlFor="json-indent" className="w-28">
          <Select id="json-indent" value={indent} onChange={(event) => setIndent(Number(event.target.value))}>
            <option value={2}>2 spaces</option>
            <option value={4}>4 spaces</option>
          </Select>
        </Field>
        <Button variant="ghost" onClick={() => { setInput(""); setOutput(""); setError(null); }}>
          Clear
        </Button>
      </div>
      <ErrorAlert message={error} />
      <OutputBox value={output} label="JSON output" mono filename="formatted.json" mime="application/json" tool="json-formatter" toolName="JSON Formatter" emptyText="Click Format JSON to validate and beautify your JSON." />
    </div>
  );
}

function Base64Inner({ mode, input }: { mode: "encode" | "decode"; input: string }) {
  const result = React.useMemo(() => {
    if (!input) return { ok: true as const, output: "" };
    try {
      return { ok: true as const, output: mode === "encode" ? encodeBase64(input) : decodeBase64(input) };
    } catch (error) {
      return { ok: false as const, error: (error as Error).message };
    }
  }, [input, mode]);

  return (
    <>
      {result.ok ? null : <ErrorAlert message={result.error} />}
      <OutputBox value={result.ok ? result.output : ""} label={mode === "encode" ? "Base64 output" : "Decoded text"} mono filename="base64-output.txt" tool="base64-encoder" toolName="Base64 Encoder & Decoder" emptyText="Output appears here as you type." />
    </>
  );
}

export function Base64Tool() {
  const [mode, setMode] = React.useState<"encode" | "decode">("encode");
  const [input, setInput] = React.useState("");

  return (
    <div className="space-y-4">
      <div className="inline-flex rounded-lg border border-border bg-card p-1" role="group" aria-label="Mode">
        {(["encode", "decode"] as const).map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={mode === value}
            onClick={() => setMode(value)}
            className={`rounded-md px-3 py-1.5 text-sm font-medium capitalize transition-colors ${mode === value ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
          >
            {value}
          </button>
        ))}
      </div>
      <Textarea
        aria-label={mode === "encode" ? "Text to encode" : "Base64 to decode"}
        placeholder={mode === "encode" ? "Hello, EVERYDAY 👋" : "SGVsbG8sIEVWRVJZREFZIPCfkYs="}
        className="min-h-36 font-mono text-sm"
        value={input}
        onChange={(event) => setInput(event.target.value)}
        spellCheck={false}
      />
      <Base64Inner mode={mode} input={input} />
    </div>
  );
}

export function UuidTool() {
  const [count, setCount] = React.useState(5);
  const [uuids, setUuids] = React.useState<string[]>([]);
  const [error, setError] = React.useState<string | null>(null);

  function generate() {
    try {
      setUuids(generateUuids(count));
      setError(null);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <Field label="How many UUIDs?" htmlFor="uuid-count" hint="1 to 1,000">
          <Input
            id="uuid-count"
            type="number"
            min={1}
            max={1000}
            className="w-36"
            value={count}
            onChange={(event) => setCount(Math.min(1000, Math.max(1, Number(event.target.value) || 1)))}
          />
        </Field>
        <Button onClick={generate}>
          <RefreshCw aria-hidden="true" />
          Generate UUID v4
        </Button>
      </div>
      <ErrorAlert message={error} />
      <OutputBox value={uuids.join("\n")} label={`UUID v4 output${uuids.length ? ` · ${uuids.length}` : ""}`} mono filename="uuids.txt" tool="uuid-generator" toolName="UUID Generator" emptyText="Click Generate to create secure random UUID v4 values." />
    </div>
  );
}

const REGEX_FLAGS = [
  { flag: "g", label: "global (g)" },
  { flag: "i", label: "ignore case (i)" },
  { flag: "m", label: "multiline (m)" },
  { flag: "s", label: "dotAll (s)" },
  { flag: "u", label: "unicode (u)" },
];

export function RegexTesterTool() {
  const [pattern, setPattern] = React.useState("(\\w+)@(\\w+\\.\\w+)");
  const [flags, setFlags] = React.useState("g");
  const [text, setText] = React.useState("Contact hello@everyday.app or support@everyday.app for help.");

  const result = React.useMemo(() => {
    if (!pattern) return { ok: true as const, matches: [], truncated: false };
    try {
      return { ok: true as const, ...runRegex(pattern, flags, text) };
    } catch (error) {
      return { ok: false as const, error: (error as Error).message };
    }
  }, [pattern, flags, text]);

  const segments = React.useMemo(() => {
    if (!result.ok || result.matches.length === 0 || !text) return null;
    const parts: { text: string; match: boolean }[] = [];
    let last = 0;
    for (const match of result.matches) {
      if (match.value === "") continue;
      if (match.index > last) parts.push({ text: text.slice(last, match.index), match: false });
      parts.push({ text: match.value, match: true });
      last = match.index + match.value.length;
    }
    if (last < text.length) parts.push({ text: text.slice(last), match: false });
    return parts;
  }, [result, text]);

  function toggleFlag(flag: string, checked: boolean) {
    setFlags((current) => {
      const set = new Set(current.split("").filter(Boolean));
      if (checked) set.add(flag);
      else set.delete(flag);
      return [...set].join("");
    });
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
        <Field label="Pattern" htmlFor="regex-pattern">
          <Input
            id="regex-pattern"
            className="font-mono text-sm"
            value={pattern}
            onChange={(event) => setPattern(event.target.value)}
            placeholder="\\b\\d{4}-\\d{2}-\\d{2}\\b"
            spellCheck={false}
          />
        </Field>
        <div className="flex flex-wrap items-end gap-x-4 gap-y-2 pb-1">
          {REGEX_FLAGS.map((item) => (
            <OptionCheckbox key={item.flag} label={item.label} checked={flags.includes(item.flag)} onChange={(v) => toggleFlag(item.flag, v)} />
          ))}
        </div>
      </div>
      <Textarea
        aria-label="Test text"
        className="min-h-32 font-mono text-sm"
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="Paste the text to test against…"
        spellCheck={false}
      />

      {result.ok ? (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground" role="status">
            <strong className="text-foreground">{result.matches.length}</strong> {result.matches.length === 1 ? "match" : "matches"}
            {result.truncated ? " (stopped at 500 matches)" : ""}
          </p>
          {segments ? (
            <pre className="max-h-48 overflow-auto whitespace-pre-wrap break-words rounded-xl border border-border bg-card p-4 font-mono text-[13px] leading-relaxed" tabIndex={0}>
              {segments.map((segment, index) =>
                segment.match ? (
                  <mark key={index} className="rounded bg-primary/25 px-0.5 text-foreground">{segment.text}</mark>
                ) : (
                  <React.Fragment key={index}>{segment.text}</React.Fragment>
                ),
              )}
            </pre>
          ) : null}
          {result.matches.length > 0 ? (
            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full text-left text-xs">
                <thead className="bg-muted/50 text-muted-foreground">
                  <tr>
                    <th className="px-3 py-2 font-medium">#</th>
                    <th className="px-3 py-2 font-medium">Match</th>
                    <th className="px-3 py-2 font-medium">Index</th>
                    <th className="px-3 py-2 font-medium">Groups</th>
                  </tr>
                </thead>
                <tbody>
                  {result.matches.slice(0, 100).map((match, index) => (
                    <tr key={`${match.index}-${index}`} className="border-t border-border font-mono">
                      <td className="px-3 py-1.5 text-muted-foreground">{index + 1}</td>
                      <td className="px-3 py-1.5 break-all">{match.value || "(empty match)"}</td>
                      <td className="px-3 py-1.5 text-muted-foreground">{match.index}</td>
                      <td className="px-3 py-1.5 break-all text-muted-foreground">
                        {match.groups.length > 0 ? match.groups.map((g, i) => <span key={i} className="mr-2">${i + 1}: {g ?? "—"}</span>) : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </div>
      ) : (
        <ErrorAlert message={result.error} />
      )}
    </div>
  );
}

const HASH_ALGORITHMS: HashAlgorithm[] = ["SHA-1", "SHA-256", "SHA-384", "SHA-512"];

export function HashGeneratorTool() {
  const [text, setText] = React.useState("");
  const [selected, setSelected] = React.useState<HashAlgorithm[]>([...HASH_ALGORITHMS]);
  const [results, setResults] = React.useState<{ algorithm: string; hash: string }[]>([]);
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  async function generate() {
    if (selected.length === 0) {
      setError("Select at least one algorithm.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const hashes = await Promise.all(selected.map(async (algorithm) => ({ algorithm, hash: await hashText(algorithm, text) })));
      setResults(hashes);
    } catch {
      setError("Could not hash the text in this browser. Web Crypto requires a secure context (HTTPS or localhost).");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <Textarea
        aria-label="Text to hash"
        placeholder="Type or paste the text to hash…"
        className="min-h-32 font-mono text-sm"
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          // Old hashes no longer match the new text, so they are cleared.
          setResults([]);
          setError(null);
        }}
      />
      <div className="flex flex-wrap gap-x-5 gap-y-2">
        {HASH_ALGORITHMS.map((algorithm) => (
          <OptionCheckbox
            key={algorithm}
            label={algorithm}
            checked={selected.includes(algorithm)}
            onChange={(checked) => {
              setSelected((current) => (checked ? [...current, algorithm] : current.filter((a) => a !== algorithm)));
              // A hidden algorithm must not keep showing an old hash.
              setResults([]);
              setError(null);
            }}
          />
        ))}
      </div>
      <Button onClick={generate} disabled={busy || text === ""}>
        {busy ? "Hashing…" : "Generate hashes"}
      </Button>
      <ErrorAlert message={error} />
      {results.length > 0 ? (
        <div className="space-y-2">
          {results.map((entry) => (
            <div key={entry.algorithm} className="rounded-xl border border-border bg-card p-3">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{entry.algorithm}</span>
                <CopyButton value={entry.hash} size="sm" variant="ghost" />
              </div>
              <p className="break-all font-mono text-xs leading-relaxed">{entry.hash}</p>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">Hashes appear here. The input is never sent to a server.</p>
      )}
    </div>
  );
}

export function UrlEncoderTool() {
  const [mode, setMode] = React.useState<"encode" | "decode">("encode");
  const [fullUrl, setFullUrl] = React.useState(false);
  const [input, setInput] = React.useState("");

  const result = React.useMemo(() => {
    if (!input) return { ok: true as const, output: "" };
    try {
      return { ok: true as const, output: mode === "encode" ? encodeUrlComponent(input, fullUrl) : decodeUrlComponent(input, fullUrl) };
    } catch (error) {
      return { ok: false as const, error: (error as Error).message };
    }
  }, [input, mode, fullUrl]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4">
        <div className="inline-flex rounded-lg border border-border bg-card p-1" role="group" aria-label="Mode">
          {(["encode", "decode"] as const).map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={mode === value}
              onClick={() => setMode(value)}
              className={`rounded-md px-3 py-1.5 text-sm font-medium capitalize transition-colors ${mode === value ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
            >
              {value}
            </button>
          ))}
        </div>
        <OptionCheckbox label="Full URL mode (keep : / ? & =)" checked={fullUrl} onChange={setFullUrl} />
      </div>
      <Textarea
        aria-label="URL or text input"
        placeholder={mode === "encode" ? "https://example.com/search?q=hello world&lang=en" : "https%3A%2F%2Fexample.com%2Fsearch%3Fq%3Dhello%20world"}
        className="min-h-28 font-mono text-sm"
        value={input}
        onChange={(event) => setInput(event.target.value)}
        spellCheck={false}
      />
      {result.ok ? null : <ErrorAlert message={result.error} />}
      <OutputBox value={result.ok ? result.output : ""} label="Output" mono filename="url-output.txt" tool="url-encoder" toolName="URL Encoder & Decoder" emptyText="Output appears here as you type." />
    </div>
  );
}

export function JwtDecoderTool() {
  const [token, setToken] = React.useState("");

  const result = React.useMemo(() => {
    if (!token.trim()) return null;
    try {
      return { ok: true as const, decoded: decodeJwt(token) };
    } catch (error) {
      return { ok: false as const, error: (error as Error).message };
    }
  }, [token]);

  const decoded = result && result.ok ? result.decoded : null;

  return (
    <div className="space-y-4">
      <Textarea
        aria-label="JWT token"
        placeholder="Paste a JSON Web Token (header.payload.signature)…"
        className="min-h-28 font-mono text-xs"
        value={token}
        onChange={(event) => setToken(event.target.value)}
        spellCheck={false}
      />
      <Alert variant="warning">
        The signature is not verified. This tool only decodes the token for inspection. Do not paste production tokens you do not trust.
      </Alert>
      {result && !result.ok ? <ErrorAlert message={result.error} /> : null}
      {decoded ? (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="rounded-full border border-border px-2.5 py-1 text-muted-foreground">alg: <code className="text-foreground">{String(decoded.header.alg ?? "unknown")}</code></span>
            {decoded.isExpired === null ? (
              <span className="rounded-full bg-muted px-2.5 py-1 text-muted-foreground">No expiry claim</span>
            ) : decoded.isExpired ? (
              <span className="rounded-full bg-destructive/10 px-2.5 py-1 font-medium text-destructive">Expired</span>
            ) : (
              <span className="rounded-full bg-success/10 px-2.5 py-1 font-medium text-success">Not expired</span>
            )}
            {decoded.expiresAt ? (
              <span className="rounded-full bg-muted px-2.5 py-1 text-muted-foreground">Expires {decoded.expiresAt.toLocaleString()}</span>
            ) : null}
          </div>
          <div className="grid gap-3 lg:grid-cols-2">
            <div className="overflow-hidden rounded-xl border border-border bg-card">
              <div className="flex items-center justify-between border-b border-border bg-muted/40 px-3 py-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Header</span>
                <CopyButton value={JSON.stringify(decoded.header, null, 2)} size="sm" variant="ghost" />
              </div>
              <pre className="max-h-64 overflow-auto p-4 font-mono text-xs">{JSON.stringify(decoded.header, null, 2)}</pre>
            </div>
            <div className="overflow-hidden rounded-xl border border-border bg-card">
              <div className="flex items-center justify-between border-b border-border bg-muted/40 px-3 py-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Payload</span>
                <CopyButton value={JSON.stringify(decoded.payload, null, 2)} size="sm" variant="ghost" />
              </div>
              <pre className="max-h-64 overflow-auto p-4 font-mono text-xs">{JSON.stringify(decoded.payload, null, 2)}</pre>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function TimestampConverterTool() {
  const [input, setInput] = React.useState("");

  const info = React.useMemo(() => {
    if (!input.trim()) return null;
    const date = parseTimestampInput(input);
    if (!date) return { error: "Could not read that value. Use a Unix timestamp, an ISO date like 2026-01-31T12:00:00Z, or click Use current time." } as const;
    return { info: timestampToInfo(date) } as const;
  }, [input]);

  const rows = info && "info" in info && info.info
    ? [
        ["ISO 8601", info.info.iso],
        ["UTC", info.info.utc],
        ["Local time", info.info.local],
        ["Unix seconds", info.info.unixSeconds],
        ["Unix milliseconds", info.info.unixMilliseconds],
        ["Relative", info.info.relative],
      ]
    : [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <Field label="Timestamp or date" htmlFor="timestamp-input" className="min-w-64 flex-1">
          <Input
            id="timestamp-input"
            className="font-mono"
            placeholder="1767225600 or 2026-01-31T12:00:00Z"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            spellCheck={false}
          />
        </Field>
        <Button variant="outline" onClick={() => setInput(String(Math.floor(Date.now() / 1000)))}>
          Use current time
        </Button>
      </div>
      {info && "error" in info ? <ErrorAlert message={info.error} /> : null}
      {rows.length > 0 ? (
        <dl className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
          {rows.map(([label, value]) => (
            <div key={label} className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:gap-4">
              <dt className="w-40 shrink-0 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</dt>
              <dd className="flex min-w-0 flex-1 items-center justify-between gap-2 font-mono text-sm">
                <span className="break-all">{value}</span>
                {value ? <CopyButton value={value} size="icon" variant="ghost" label={`Copy ${label}`} /> : null}
              </dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <TriangleAlert aria-hidden="true" className="size-4" />
          Enter a value or use the current time to see all formats.
        </p>
      )}
    </div>
  );
}

const SAMPLE_XML = '<?xml version="1.0"?><catalog><book id="1"><title>EVERYDAY</title><price>0</price></book><book id="2"><title>Tools</title></book></catalog>';

export function XmlFormatterTool() {
  const [input, setInput] = React.useState("");
  const [indent, setIndent] = React.useState(2);
  const [output, setOutput] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);

  function run(mode: "format" | "minify") {
    if (input.trim() === "") {
      setOutput("");
      setError("Input is empty. Paste some XML first.");
      return;
    }
    try {
      setOutput(mode === "format" ? formatXml(input, indent) : minifyXml(input));
      setError(null);
    } catch (err) {
      setOutput("");
      setError((err as Error).message);
    }
  }

  return (
    <div className="space-y-4">
      <Textarea
        aria-label="XML input"
        placeholder={SAMPLE_XML}
        className="min-h-44 font-mono text-xs"
        value={input}
        onChange={(event) => {
          setInput(event.target.value);
          setOutput("");
          setError(null);
        }}
        spellCheck={false}
      />
      <div className="flex flex-wrap items-end gap-3">
        <Button onClick={() => run("format")}>Format XML</Button>
        <Button variant="outline" onClick={() => run("minify")}>
          Minify
        </Button>
        <Field label="Indent" htmlFor="xml-indent" className="w-28">
          <Select id="xml-indent" value={indent} onChange={(event) => setIndent(Number(event.target.value))}>
            <option value={2}>2 spaces</option>
            <option value={4}>4 spaces</option>
          </Select>
        </Field>
        <Button variant="ghost" onClick={() => { setInput(""); setOutput(""); setError(null); }}>
          Clear
        </Button>
      </div>
      <ErrorAlert message={error} />
      <OutputBox
        value={output}
        label="XML output"
        mono
        filename="formatted.xml"
        mime="application/xml"
        tool="xml-formatter"
        toolName="XML Formatter"
        emptyText="Click Format XML to indent or minify your XML."
      />
    </div>
  );
}

const DELIMITERS = [
  { id: "auto", label: "Detect automatically" },
  { id: ",", label: "Comma ( , )" },
  { id: ";", label: "Semicolon ( ; )" },
  { id: "\t", label: "Tab" },
  { id: "|", label: "Pipe ( | )" },
];

const SAMPLE_CSV = 'name,role,city\n"Ana, Ruiz",Designer,Lisbon\nBen,Developer,Berlin';

export function CsvToJsonTool() {
  const [input, setInput] = React.useState("");
  const [header, setHeader] = React.useState(true);
  const [delimiter, setDelimiter] = React.useState("auto");
  const [output, setOutput] = React.useState("");
  const [message, setMessage] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  function convert() {
    const result = csvToJson(input, { header, delimiter: delimiter === "auto" ? undefined : delimiter });
    if (result.ok) {
      setOutput(result.output);
      setError(null);
      setMessage(
        header
          ? `${result.rows.toLocaleString()} row${result.rows === 1 ? "" : "s"} with ${result.columns.length} column${result.columns.length === 1 ? "" : "s"}.`
          : `${result.rows.toLocaleString()} row${result.rows === 1 ? "" : "s"} as arrays.`,
      );
    } else {
      setOutput("");
      setMessage(null);
      setError(result.error);
    }
  }

  return (
    <div className="space-y-4">
      <Textarea
        aria-label="CSV input"
        placeholder={SAMPLE_CSV}
        className="min-h-44 font-mono text-xs"
        value={input}
        onChange={(event) => {
          setInput(event.target.value);
          setOutput("");
          setMessage(null);
          setError(null);
        }}
        spellCheck={false}
      />
      <div className="flex flex-wrap items-end gap-4">
        <Field label="Separator" htmlFor="csv-delimiter">
          <Select id="csv-delimiter" className="w-52" value={delimiter} onChange={(event) => setDelimiter(event.target.value)}>
            {DELIMITERS.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </Select>
        </Field>
        <OptionCheckbox label="First row is a header" checked={header} onChange={setHeader} />
        <Button onClick={convert}>Convert to JSON</Button>
      </div>
      <ErrorAlert message={error} />
      {message ? (
        <p className="text-sm text-muted-foreground" role="status">
          {message}
        </p>
      ) : null}
      <OutputBox
        value={output}
        label="JSON output"
        mono
        filename="data.json"
        mime="application/json"
        tool="csv-to-json"
        toolName="CSV to JSON"
        emptyText="Click Convert to JSON to turn your rows into JSON."
      />
    </div>
  );
}

const SAMPLE_JSON_ROWS = '[{"name":"Ana","role":"Designer"},{"name":"Ben","role":"Developer","city":"Berlin"}]';

export function JsonToCsvTool() {
  const [input, setInput] = React.useState("");
  const [delimiter, setDelimiter] = React.useState(",");
  const [output, setOutput] = React.useState("");
  const [message, setMessage] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  function convert() {
    const result = jsonToCsv(input, delimiter);
    if (result.ok) {
      setOutput(result.output);
      setError(null);
      setMessage(`${result.rows.toLocaleString()} row${result.rows === 1 ? "" : "s"}${result.columns.length > 0 ? ` with ${result.columns.length} columns` : ""}.`);
    } else {
      setOutput("");
      setMessage(null);
      setError(result.error);
    }
  }

  return (
    <div className="space-y-4">
      <Textarea
        aria-label="JSON input"
        placeholder={SAMPLE_JSON_ROWS}
        className="min-h-44 font-mono text-xs"
        value={input}
        onChange={(event) => {
          setInput(event.target.value);
          setOutput("");
          setMessage(null);
          setError(null);
        }}
        spellCheck={false}
      />
      <div className="flex flex-wrap items-end gap-4">
        <Field label="Separator" htmlFor="json-csv-delimiter">
          <Select id="json-csv-delimiter" className="w-44" value={delimiter} onChange={(event) => setDelimiter(event.target.value)}>
            <option value=",">Comma ( , )</option>
            <option value=";">Semicolon ( ; )</option>
            <option value="\t">Tab</option>
          </Select>
        </Field>
        <Button onClick={convert}>Convert to CSV</Button>
      </div>
      <ErrorAlert message={error} />
      {message ? (
        <p className="text-sm text-muted-foreground" role="status">
          {message}
        </p>
      ) : null}
      <OutputBox
        value={output}
        label="CSV output"
        mono
        filename="data.csv"
        mime="text/csv"
        tool="json-to-csv"
        toolName="JSON to CSV"
        emptyText="Click Convert to CSV to turn your array into rows."
      />
    </div>
  );
}

const NUMBER_BASES: { base: NumberBase; label: string }[] = [
  { base: 2, label: "Binary (base 2)" },
  { base: 8, label: "Octal (base 8)" },
  { base: 10, label: "Decimal (base 10)" },
  { base: 16, label: "Hexadecimal (base 16)" },
];

export function NumberBaseConverterTool() {
  const [value, setValue] = React.useState("");
  const [from, setFrom] = React.useState<NumberBase>(10);

  const result = React.useMemo(() => {
    if (value.trim() === "") return { ok: true as const, rows: [] as { label: string; value: string }[] };
    try {
      return {
        ok: true as const,
        rows: NUMBER_BASES.map((item) => ({ label: item.label, value: convertBase(value, from, item.base) })),
      };
    } catch (error) {
      return { ok: false as const, error: (error as Error).message };
    }
  }, [value, from]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-4">
        <Field label="Number" htmlFor="base-value" className="min-w-56 flex-1" hint="Prefixes like 0x, 0b and 0o are allowed when they match the base.">
          <Input
            id="base-value"
            className="font-mono"
            placeholder="255 or 11111111 or ff"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            spellCheck={false}
          />
        </Field>
        <Field label="Source base" htmlFor="base-from">
          <Select id="base-from" className="w-52" value={from} onChange={(event) => setFrom(Number(event.target.value) as NumberBase)}>
            {NUMBER_BASES.map((item) => (
              <option key={item.base} value={item.base}>
                {item.label}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      {result.ok ? null : <ErrorAlert message={result.error} />}
      {result.ok && result.rows.length > 0 ? (
        <dl className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
          {result.rows.map((row) => (
            <div key={row.label} className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:gap-4">
              <dt className="w-48 shrink-0 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{row.label}</dt>
              <dd className="flex min-w-0 flex-1 items-center justify-between gap-2 font-mono text-sm">
                <span className="break-all">{row.value}</span>
                <CopyButton value={row.value} size="icon" variant="ghost" label={`Copy ${row.label}`} />
              </dd>
            </div>
          ))}
        </dl>
      ) : result.ok ? (
        <p className="text-sm text-muted-foreground">Enter a whole number to see it in all four bases.</p>
      ) : null}
      <p className="text-xs leading-relaxed text-muted-foreground">
        Big values are exact. The tool uses whole-number math and does not round.
      </p>
    </div>
  );
}

export function UrlParserTool() {
  const [input, setInput] = React.useState("");
  const result = React.useMemo(() => (input.trim() === "" ? null : parseUrl(input)), [input]);

  const rows: [string, string][] = result && result.ok
    ? [
        ["Full URL", result.url.href],
        ["Scheme", result.url.protocol],
        ["Host", result.url.host],
        ["Host name", result.url.hostname],
        ["Port", result.url.port || "Default"],
        ["Path", result.url.pathname],
        ["Query", result.url.search || "None"],
        ["Fragment", result.url.hash || "None"],
        ["User name", result.url.username || "None"],
        ["Password", result.url.hasPassword ? "Present (hidden)" : "None"],
      ]
    : [];

  return (
    <div className="space-y-4">
      <Field label="URL" htmlFor="url-input" hint="A missing scheme is filled in as https so you can inspect short links.">
        <Input
          id="url-input"
          className="font-mono"
          placeholder="https://everyday.app/tools?plan=pro&ref=docs#pricing"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          spellCheck={false}
        />
      </Field>
      {result && !result.ok ? <ErrorAlert message={result.error} /> : null}
      {result && result.ok && result.assumedScheme ? (
        <Alert variant="info">No scheme was found, so the tool read this URL as https://{result.url.hostname}.</Alert>
      ) : null}
      {rows.length > 0 ? (
        <dl className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
          {rows.map(([label, value]) => (
            <div key={label} className="flex flex-col gap-1 px-4 py-2.5 sm:flex-row sm:items-center sm:gap-4">
              <dt className="w-40 shrink-0 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</dt>
              <dd className="flex min-w-0 flex-1 items-center justify-between gap-2 font-mono text-sm">
                <span className="break-all">{value}</span>
                <CopyButton value={value} size="icon" variant="ghost" label={`Copy ${label}`} />
              </dd>
            </div>
          ))}
        </dl>
      ) : null}
      {result && result.ok && result.url.params.length > 0 ? (
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Query parameters</caption>
            <thead className="bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th scope="col" className="px-3 py-2 font-medium">Parameter</th>
                <th scope="col" className="px-3 py-2 font-medium">Value</th>
              </tr>
            </thead>
            <tbody>
              {result.url.params.map((param, index) => (
                <tr key={`${param.key}-${index}`} className="border-t border-border">
                  <td className="px-3 py-1.5 font-mono break-all">{param.key}</td>
                  <td className="px-3 py-1.5 font-mono break-all text-muted-foreground">{param.value === "" ? "(empty)" : param.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}

export const DEVELOPER_TOOLS = {
  "json-formatter": JsonFormatterTool,
  "base64-encoder": Base64Tool,
  "uuid-generator": UuidTool,
  "regex-tester": RegexTesterTool,
  "hash-generator": HashGeneratorTool,
  "url-encoder": UrlEncoderTool,
  "jwt-decoder": JwtDecoderTool,
  "timestamp-converter": TimestampConverterTool,
  "xml-formatter": XmlFormatterTool,
  "csv-to-json": CsvToJsonTool,
  "json-to-csv": JsonToCsvTool,
  "number-base-converter": NumberBaseConverterTool,
  "url-parser": UrlParserTool,
} as const;
