// ── JSON ─────────────────────────────────────────────────────
export type JsonResult = { ok: true; output: string } | { ok: false; error: string };

export function formatJson(input: string, indent = 2): JsonResult {
  if (input.trim() === "") return { ok: false, error: "Input is empty. Paste some JSON first." };
  try {
    const parsed: unknown = JSON.parse(input);
    return { ok: true, output: JSON.stringify(parsed, null, indent) };
  } catch (error) {
    return { ok: false, error: `Invalid JSON: ${(error as Error).message}` };
  }
}

export function minifyJson(input: string): JsonResult {
  if (input.trim() === "") return { ok: false, error: "Input is empty. Paste some JSON first." };
  try {
    const parsed: unknown = JSON.parse(input);
    return { ok: true, output: JSON.stringify(parsed) };
  } catch (error) {
    return { ok: false, error: `Invalid JSON: ${(error as Error).message}` };
  }
}

// ── Base64 ───────────────────────────────────────────────────
export function encodeBase64(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

export function decodeBase64(input: string): string {
  const normalized = input.replace(/\s+/g, "");
  if (normalized.length === 0) throw new Error("Input is empty.");
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(normalized)) {
    throw new Error("Invalid Base64 input. It contains characters that are not allowed.");
  }
  const remainder = normalized.length % 4;
  if (remainder === 1) throw new Error("Invalid Base64 input. The length is not valid.");
  const padded = remainder === 0 ? normalized : normalized + "=".repeat(4 - remainder);
  try {
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    throw new Error("Invalid Base64 input, or the decoded bytes are not valid UTF-8 text.");
  }
}

// ── URLs ─────────────────────────────────────────────────────
export function encodeUrlComponent(input: string, fullUrl = false): string {
  return fullUrl ? encodeURI(input) : encodeURIComponent(input);
}

export function decodeUrlComponent(input: string, fullUrl = false): string {
  try {
    return fullUrl ? decodeURI(input) : decodeURIComponent(input);
  } catch {
    throw new Error("Invalid URL encoding. Check for incomplete percent sequences like %2.");
  }
}

// ── JWT ──────────────────────────────────────────────────────
export interface DecodedJwt {
  header: Record<string, unknown>;
  payload: Record<string, unknown>;
  signature: string;
  expiresAt: Date | null;
  issuedAt: Date | null;
  isExpired: boolean | null;
}

function decodeBase64Url(part: string): string {
  const normalized = part.replace(/-/g, "+").replace(/_/g, "/");
  const remainder = normalized.length % 4;
  const padded = remainder === 0 ? normalized : normalized + "=".repeat(4 - remainder);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}

/**
 * Decodes a JWT for inspection only. The signature is NOT verified.
 */
export function decodeJwt(token: string, now = Date.now()): DecodedJwt {
  const parts = token.trim().split(".");
  if (parts.length !== 3) throw new Error("A JWT must have three dot-separated parts: header.payload.signature.");
  const [headerPart, payloadPart, signaturePart] = parts as [string, string, string];
  if (!headerPart || !payloadPart) throw new Error("The JWT header or payload is empty.");

  let header: unknown;
  let payload: unknown;
  try {
    header = JSON.parse(decodeBase64Url(headerPart));
  } catch {
    throw new Error("The JWT header is not valid Base64URL-encoded JSON.");
  }
  try {
    payload = JSON.parse(decodeBase64Url(payloadPart));
  } catch {
    throw new Error("The JWT payload is not valid Base64URL-encoded JSON.");
  }
  if (typeof header !== "object" || header === null || Array.isArray(header)) {
    throw new Error("The JWT header must be a JSON object.");
  }
  if (typeof payload !== "object" || payload === null || Array.isArray(payload)) {
    throw new Error("The JWT payload must be a JSON object.");
  }

  const claims = payload as Record<string, unknown>;
  const exp = typeof claims.exp === "number" ? claims.exp : null;
  const iat = typeof claims.iat === "number" ? claims.iat : null;

  return {
    header: header as Record<string, unknown>,
    payload: claims,
    signature: signaturePart,
    expiresAt: exp === null ? null : new Date(exp * 1000),
    issuedAt: iat === null ? null : new Date(iat * 1000),
    isExpired: exp === null ? null : exp * 1000 < now,
  };
}

// ── Timestamps ───────────────────────────────────────────────
export interface TimestampInfo {
  iso: string;
  utc: string;
  local: string;
  unixSeconds: string;
  unixMilliseconds: string;
  relative: string;
}

/**
 * Accepts Unix seconds (10 digits), Unix milliseconds, or any date string
 * that the JavaScript Date parser understands.
 */
export function parseTimestampInput(input: string, now = Date.now()): Date | null {
  const trimmed = input.trim();
  if (trimmed === "") return null;
  if (/^-?\d+(\.\d+)?$/.test(trimmed)) {
    const num = Number(trimmed);
    if (!Number.isFinite(num)) return null;
    const ms = Math.abs(num) < 100_000_000_000 ? num * 1000 : num;
    const d = new Date(ms);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) {
    if (trimmed === "now") return new Date(now);
    return null;
  }
  return parsed;
}

export function timestampToInfo(date: Date, now = Date.now()): TimestampInfo {
  if (Number.isNaN(date.getTime())) throw new Error("Invalid date.");
  const diff = date.getTime() - now;
  const abs = Math.abs(diff);
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  let relative: string;
  if (abs < 60_000) relative = rtf.format(Math.round(diff / 1000), "second");
  else if (abs < 3_600_000) relative = rtf.format(Math.round(diff / 60_000), "minute");
  else if (abs < 86_400_000) relative = rtf.format(Math.round(diff / 3_600_000), "hour");
  else if (abs < 31_536_000_000) relative = rtf.format(Math.round(diff / 86_400_000), "day");
  else relative = rtf.format(Math.round(diff / 31_536_000_000), "year");

  return {
    iso: date.toISOString(),
    utc: date.toUTCString(),
    local: date.toString(),
    unixSeconds: String(Math.floor(date.getTime() / 1000)),
    unixMilliseconds: String(date.getTime()),
    relative,
  };
}

// ── Regex ────────────────────────────────────────────────────
export interface RegexMatch {
  index: number;
  value: string;
  groups: (string | undefined)[];
  namedGroups?: Record<string, string | undefined>;
}

export interface RegexResult {
  matches: RegexMatch[];
  truncated: boolean;
}

export function runRegex(pattern: string, flags: string, text: string, maxMatches = 500): RegexResult {
  const safeFlags = flags.replace(/[^gimsuvy]/g, "");
  const globalFlags = safeFlags.includes("g") ? safeFlags : safeFlags + "g";
  const regex = new RegExp(pattern, globalFlags);
  const matches: RegexMatch[] = [];
  let match: RegExpExecArray | null;
  let truncated = false;
  while ((match = regex.exec(text)) !== null) {
    if (matches.length >= maxMatches) {
      truncated = true;
      break;
    }
    matches.push({
      index: match.index,
      value: match[0],
      groups: match.slice(1),
      namedGroups: match.groups,
    });
    if (match[0] === "") regex.lastIndex += 1;
    if (regex.lastIndex > text.length) break;
  }
  return { matches, truncated };
}

// ── UUID ─────────────────────────────────────────────────────
export function generateUuids(count: number): string[] {
  const n = Math.min(1000, Math.max(1, Math.floor(count)));
  const out: string[] = [];
  for (let i = 0; i < n; i++) out.push(crypto.randomUUID());
  return out;
}

// ── Hashing (Web Crypto) ─────────────────────────────────────
export type HashAlgorithm = "SHA-1" | "SHA-256" | "SHA-384" | "SHA-512";

export async function hashText(algorithm: HashAlgorithm, text: string): Promise<string> {
  const data = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest(algorithm, data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

// ── XML ──────────────────────────────────────────────────────
export function formatXml(input: string, indentSize = 2): string {
  const trimmed = input.trim();
  if (trimmed === "") throw new Error("Input is empty. Paste some XML first.");
  const indent = " ".repeat(Math.min(8, Math.max(0, Math.floor(indentSize))));
  const normalized = trimmed.replace(/>\s+</g, "><");
  const tokens = normalized.match(/<[^>]+>|[^<]+/g);
  if (!tokens) throw new Error("No XML content found.");
  const stack: string[] = [];
  const output: string[] = [];
  let sawRoot = false;

  for (let index = 0; index < tokens.length; index++) {
    const token = tokens[index]!;
    if (token.startsWith("<")) {
      if (/^<\?/.test(token) || /^<!/.test(token)) {
        output.push(indent.repeat(stack.length) + token);
        continue;
      }
      if (token.startsWith("</")) {
        const name = token.slice(2, -1).trim();
        const open = stack.pop();
        if (open !== name) {
          throw new Error(`Mismatched closing tag </${name}>${open ? ` (expected </${open}>)` : ""}.`);
        }
        output.push(indent.repeat(stack.length) + token);
        continue;
      }
      const selfClosing = token.endsWith("/>");
      const nameMatch = /^<([^\s/>]+)/.exec(token);
      if (!nameMatch) throw new Error(`Invalid tag: ${token}`);
      const name = nameMatch[1] ?? "";
      if (stack.length === 0) {
        if (sawRoot) throw new Error("XML must have a single root element.");
        sawRoot = true;
      }
      output.push(indent.repeat(stack.length) + token);
      if (!selfClosing) stack.push(name);
      continue;
    }
    const text = token.trim();
    if (text.length > 0) {
      const parent = stack[stack.length - 1];
      const last = output[output.length - 1];
      const next = tokens[index + 1];
      // Keep an element that holds only text on one line: <name>value</name>.
      const openName = last === undefined ? null : /^<([^\s/>]+)/.exec(last.trimStart())?.[1] ?? null;
      if (parent && next === `</${parent}>` && openName === parent) {
        output[output.length - 1] = `${last}${text}</${parent}>`;
        stack.pop();
        index += 1;
      } else {
        output.push(indent.repeat(stack.length) + text);
      }
    }
  }
  if (stack.length > 0) throw new Error(`Unclosed tag <${stack[stack.length - 1]}>`);
  if (!sawRoot) throw new Error("XML must have a root element.");
  return output.join("\n");
}

export function minifyXml(input: string): string {
  const trimmed = input.trim();
  if (trimmed === "") throw new Error("Input is empty. Paste some XML first.");
  // Only whitespace between tags is removed. Text content keeps its spaces.
  const minified = trimmed.replace(/>\s+</g, "><");
  if (!minified.includes("<")) throw new Error("No XML content found.");
  return minified;
}

// ── CSV and JSON ─────────────────────────────────────────────
export interface CsvToJsonOptions {
  header: boolean;
  delimiter?: string;
}

export type CsvResult =
  | { ok: true; output: string; rows: number; columns: string[] }
  | { ok: false; error: string };

function detectDelimiter(input: string): string {
  const firstLine = input.split(/\r?\n/)[0] ?? "";
  const candidates = [",", ";", "\t", "|"];
  let best = ",";
  let bestCount = 0;
  for (const candidate of candidates) {
    const count = firstLine.split(candidate).length - 1;
    if (count > bestCount) {
      bestCount = count;
      best = candidate;
    }
  }
  return best;
}

/** RFC 4180 style parser: quoted fields, escaped quotes and CRLF line endings. */
export function parseCsv(input: string, delimiter?: string): string[][] {
  const text = input.replace(/^\uFEFF/, "");
  if (text.trim() === "") throw new Error("Input is empty. Paste CSV data first.");
  const separator = delimiter && delimiter.length === 1 ? delimiter : detectDelimiter(text);
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  let index = 0;

  while (index < text.length) {
    const char = text[index] ?? "";
    if (inQuotes) {
      if (char === '"') {
        if (text[index + 1] === '"') {
          field += '"';
          index += 2;
          continue;
        }
        inQuotes = false;
        index += 1;
        continue;
      }
      field += char;
      index += 1;
      continue;
    }
    if (char === '"') {
      inQuotes = true;
      index += 1;
      continue;
    }
    if (char === separator) {
      row.push(field);
      field = "";
      index += 1;
      continue;
    }
    if (char === "\n" || char === "\r") {
      row.push(field);
      field = "";
      if (!(row.length === 1 && row[0] === "")) rows.push(row);
      row = [];
      index += char === "\r" && text[index + 1] === "\n" ? 2 : 1;
      continue;
    }
    field += char;
    index += 1;
  }

  if (inQuotes) throw new Error("A quoted value is not closed. Check for a missing double quote.");
  row.push(field);
  if (!(row.length === 1 && row[0] === "")) rows.push(row);
  if (rows.length === 0) throw new Error("No rows found in the CSV data.");
  return rows;
}

export function csvToJson(input: string, options: CsvToJsonOptions = { header: true }): CsvResult {
  let rows: string[][];
  try {
    rows = parseCsv(input, options.delimiter);
  } catch (error) {
    return { ok: false, error: (error as Error).message };
  }

  if (!options.header) {
    return { ok: true, output: JSON.stringify(rows, null, 2), rows: rows.length, columns: [] };
  }

  const headerRow = rows[0] ?? [];
  const columns = headerRow.map((name, index) => (name.trim() === "" ? `column_${index + 1}` : name.trim()));
  if (columns.length === 0) return { ok: false, error: "The header row is empty." };
  const duplicate = columns.find((name, index) => columns.indexOf(name) !== index);
  if (duplicate) return { ok: false, error: `The header uses the name "${duplicate}" more than once. Make every column name unique.` };

  const objects: Record<string, string>[] = [];
  for (let index = 1; index < rows.length; index++) {
    const row = rows[index] ?? [];
    if (row.length !== columns.length) {
      return {
        ok: false,
        error: `Row ${index + 1} has ${row.length} value${row.length === 1 ? "" : "s"} but the header has ${columns.length}. Check for a missing or extra separator.`,
      };
    }
    const entry: Record<string, string> = {};
    columns.forEach((name, columnIndex) => {
      entry[name] = row[columnIndex] ?? "";
    });
    objects.push(entry);
  }

  return { ok: true, output: JSON.stringify(objects, null, 2), rows: objects.length, columns };
}

export function jsonToCsv(input: string, delimiter = ","): CsvResult {
  if (input.trim() === "") return { ok: false, error: "Input is empty. Paste a JSON array first." };
  let parsed: unknown;
  try {
    parsed = JSON.parse(input);
  } catch (error) {
    return { ok: false, error: `Invalid JSON: ${(error as Error).message}` };
  }
  if (!Array.isArray(parsed)) return { ok: false, error: "JSON must be an array. Wrap your data in [ ] to use it as rows." };
  if (parsed.length === 0) return { ok: false, error: "The array is empty, so there are no rows to convert." };
  const separator = delimiter.length === 1 ? delimiter : ",";

  const needsQuotes = (value: string) => value.includes(separator) || value.includes('"') || /[\r\n]/.test(value);
  const formatCell = (value: unknown): string => {
    let text: string;
    if (value === null || value === undefined) text = "";
    else if (typeof value === "object") text = JSON.stringify(value);
    else text = String(value);
    return needsQuotes(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };

  const first = parsed[0];
  let header: string[] = [];
  let rows: string[][];

  if (Array.isArray(first)) {
    const invalidIndex = parsed.findIndex((row) => !Array.isArray(row));
    if (invalidIndex !== -1) {
      return { ok: false, error: `Row ${invalidIndex + 1} is not an array. Use the same shape for every row.` };
    }
    rows = (parsed as unknown[][]).map((row) => row.map((cell) => formatCell(cell)));
  } else if (typeof first === "object" && first !== null) {
    const keys: string[] = [];
    for (const item of parsed) {
      if (typeof item !== "object" || item === null || Array.isArray(item)) {
        return { ok: false, error: "Every item must be an object so the keys can become column names." };
      }
      for (const key of Object.keys(item)) {
        if (!keys.includes(key)) keys.push(key);
      }
    }
    header = keys;
    rows = parsed.map((item) =>
      keys.map((key) => formatCell((item as Record<string, unknown>)[key])),
    );
  } else {
    return { ok: false, error: "JSON must be an array of objects or an array of arrays." };
  }

  const lines = [header.length > 0 ? header.map((name) => formatCell(name)).join(separator) : null, ...rows.map((row) => row.join(separator))]
    .filter((line): line is string => line !== null);

  return { ok: true, output: lines.join("\n"), rows: rows.length, columns: header };
}

// ── Number bases ─────────────────────────────────────────────
export type NumberBase = 2 | 8 | 10 | 16;

const BASE_PREFIX: Record<NumberBase, string> = { 2: "0b", 8: "0o", 10: "", 16: "0x" };
const BASE_DIGITS: Record<NumberBase, RegExp> = {
  2: /^[01]+$/,
  8: /^[0-7]+$/,
  10: /^[0-9]+$/,
  16: /^[0-9a-f]+$/,
};

export function convertBase(value: string, from: NumberBase, to: NumberBase): string {
  let text = value.trim();
  if (text === "") throw new Error("Enter a number to convert.");
  const negative = text.startsWith("-");
  if (negative || text.startsWith("+")) text = text.slice(1);
  text = text.toLowerCase().replace(/_/g, "");

  const prefix = BASE_PREFIX[from];
  if (prefix && text.startsWith(prefix)) text = text.slice(prefix.length);
  else if (/^0[xbo]/.test(text)) {
    throw new Error(`The prefix does not match base ${from}. Remove it or change the source base.`);
  }

  if (text === "" || !BASE_DIGITS[from].test(text)) {
    throw new Error(`"${value.trim()}" is not a valid base ${from} number.`);
  }

  const parsed = BigInt(`${prefix}${text}`);
  const result = parsed.toString(to);
  return negative ? `-${result}` : result;
}

// ── URL parts ────────────────────────────────────────────────
export interface ParsedUrl {
  href: string;
  protocol: string;
  username: string;
  hasPassword: boolean;
  host: string;
  hostname: string;
  port: string;
  pathname: string;
  search: string;
  hash: string;
  params: { key: string; value: string }[];
}

export type UrlParseResult =
  | { ok: true; url: ParsedUrl; assumedScheme: boolean }
  | { ok: false; error: string };

export function parseUrl(input: string): UrlParseResult {
  const trimmed = input.trim();
  if (trimmed === "") return { ok: false, error: "Enter a URL to inspect." };
  let assumedScheme = false;
  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) {
      return { ok: false, error: "This URL is not valid. Check for broken characters or an empty host." };
    }
    try {
      url = new URL(`https://${trimmed}`);
      assumedScheme = true;
    } catch {
      return { ok: false, error: "This is not a valid URL. Include a scheme such as https:// and a host name." };
    }
  }
  if (!url.hostname) return { ok: false, error: "This URL has no host name." };

  // Credentials stay out of the reported URL so a password is never shown.
  const safeHref =
    url.origin === "null" ? url.href : `${url.origin}${url.pathname}${url.search}${url.hash}`;

  return {
    ok: true,
    assumedScheme,
    url: {
      href: safeHref,
      protocol: url.protocol.replace(/:$/, ""),
      username: url.username,
      hasPassword: url.password !== "",
      host: url.host,
      hostname: url.hostname,
      port: url.port,
      pathname: url.pathname,
      search: url.search,
      hash: url.hash,
      params: [...url.searchParams.entries()].map(([key, value]) => ({ key, value })),
    },
  };
}
