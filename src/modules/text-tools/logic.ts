export interface TextStats {
  characters: number;
  charactersNoSpaces: number;
  words: number;
  sentences: number;
  paragraphs: number;
  lines: number;
  uniqueWords: number;
  readingTimeMinutes: number;
  speakingTimeMinutes: number;
}

export function countText(input: string): TextStats {
  const characters = [...input].length;
  const charactersNoSpaces = [...input.replace(/\s/gu, "")].length;
  const words = input.trim() ? input.trim().split(/\s+/u).filter(Boolean) : [];
  const sentences = input
    .split(/[.!?]+(?:\s+|$)/u)
    .map((s) => s.trim())
    .filter(Boolean).length;
  const paragraphs = input
    .split(/\n\s*\n/u)
    .map((p) => p.trim())
    .filter(Boolean).length;
  const lines = input === "" ? 0 : input.split(/\r?\n/u).length;
  const normalizedWords = words
    .map((w) => w.toLowerCase().replace(/[^\p{L}\p{N}'-]/gu, ""))
    .filter(Boolean);

  return {
    characters,
    charactersNoSpaces,
    words: words.length,
    sentences,
    paragraphs,
    lines,
    uniqueWords: new Set(normalizedWords).size,
    readingTimeMinutes: words.length / 200,
    speakingTimeMinutes: words.length / 130,
  };
}

export type CaseMode =
  | "lower"
  | "upper"
  | "title"
  | "sentence"
  | "camel"
  | "pascal"
  | "snake"
  | "kebab";

export const CASE_MODES: { id: CaseMode; label: string }[] = [
  { id: "lower", label: "lowercase" },
  { id: "upper", label: "UPPERCASE" },
  { id: "title", label: "Title Case" },
  { id: "sentence", label: "Sentence case" },
  { id: "camel", label: "camelCase" },
  { id: "pascal", label: "PascalCase" },
  { id: "snake", label: "snake_case" },
  { id: "kebab", label: "kebab-case" },
];

function splitWords(input: string): string[] {
  return input
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

function capitalize(word: string): string {
  const lower = word.toLowerCase();
  return lower.length === 0 ? lower : ([...lower][0] ?? "").toUpperCase() + lower.slice(1);
}

export function convertCase(input: string, mode: CaseMode): string {
  switch (mode) {
    case "lower":
      return input.toLowerCase();
    case "upper":
      return input.toUpperCase();
    case "title":
      return input.toLowerCase().replace(/(^|\s)(\p{L})/gu, (_m, space: string, letter: string) => space + letter.toUpperCase());
    case "sentence":
      return input
        .toLowerCase()
        .replace(/(^|[.!?]\s+)(\p{L})/gu, (_m, prefix: string, letter: string) => prefix + letter.toUpperCase());
    case "camel": {
      const words = splitWords(input).map((w) => w.toLowerCase());
      return words.map((w, i) => (i === 0 ? w : capitalize(w))).join("");
    }
    case "pascal":
      return splitWords(input).map(capitalize).join("");
    case "snake":
      return splitWords(input).map((w) => w.toLowerCase()).join("_");
    case "kebab":
      return splitWords(input).map((w) => w.toLowerCase()).join("-");
  }
}

export type DiffRowType = "same" | "added" | "removed";

export interface DiffRow {
  type: DiffRowType;
  text: string;
  aLine?: number;
  bLine?: number;
}

export interface DiffResult {
  rows: DiffRow[];
  added: number;
  removed: number;
  unchanged: number;
  truncated: boolean;
}

const MAX_DIFF_CELLS = 4_000_000;

/**
 * Line-by-line diff using the longest common subsequence.
 * For very large inputs the table is skipped and the result is marked
 * as truncated (every old line removed, every new line added).
 */
export function diffLines(before: string, after: string): DiffResult {
  const a = before === "" ? [] : before.replace(/\r\n/g, "\n").split("\n");
  const b = after === "" ? [] : after.replace(/\r\n/g, "\n").split("\n");
  const n = a.length;
  const m = b.length;

  if (n * m > MAX_DIFF_CELLS) {
    const rows: DiffRow[] = [
      ...a.map((text, i): DiffRow => ({ type: "removed", text, aLine: i + 1 })),
      ...b.map((text, i): DiffRow => ({ type: "added", text, bLine: i + 1 })),
    ];
    return { rows, added: m, removed: n, unchanged: 0, truncated: true };
  }

  const width = m + 1;
  const table = new Uint32Array((n + 1) * width);
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      table[i * width + j] =
        a[i] === b[j]
          ? (table[(i + 1) * width + (j + 1)] ?? 0) + 1
          : Math.max(table[(i + 1) * width + j] ?? 0, table[i * width + (j + 1)] ?? 0);
    }
  }

  const rows: DiffRow[] = [];
  let added = 0;
  let removed = 0;
  let unchanged = 0;
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      rows.push({ type: "same", text: a[i] ?? "", aLine: i + 1, bLine: j + 1 });
      unchanged++;
      i++;
      j++;
    } else if ((table[(i + 1) * width + j] ?? 0) >= (table[i * width + (j + 1)] ?? 0)) {
      rows.push({ type: "removed", text: a[i] ?? "", aLine: i + 1 });
      removed++;
      i++;
    } else {
      rows.push({ type: "added", text: b[j] ?? "", bLine: j + 1 });
      added++;
      j++;
    }
  }
  while (i < n) {
    rows.push({ type: "removed", text: a[i] ?? "", aLine: i + 1 });
    removed++;
    i++;
  }
  while (j < m) {
    rows.push({ type: "added", text: b[j] ?? "", bLine: j + 1 });
    added++;
    j++;
  }
  return { rows, added, removed, unchanged, truncated: false };
}

const LOREM_WORDS = (
  "lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et " +
  "dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea " +
  "commodo consequat duis aute irure in reprehenderit voluptate velit esse cillum eu fugiat nulla pariatur " +
  "excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim id est laborum"
).split(" ");

export const LOREM_FIRST_SENTENCE = "Lorem ipsum dolor sit amet, consectetur adipiscing elit.";

export function generateLoremIpsum(
  paragraphs: number,
  sentencesPerParagraph = 4,
  startWithLorem = true,
  random: () => number = Math.random,
): string {
  const pCount = Math.min(20, Math.max(1, Math.floor(paragraphs)));
  const sCount = Math.min(20, Math.max(1, Math.floor(sentencesPerParagraph)));
  const result: string[] = [];

  for (let p = 0; p < pCount; p++) {
    const sentences: string[] = [];
    for (let s = 0; s < sCount; s++) {
      if (p === 0 && s === 0 && startWithLorem) {
        sentences.push(LOREM_FIRST_SENTENCE);
        continue;
      }
      const wordCount = 6 + Math.floor(random() * 7);
      const words: string[] = [];
      for (let w = 0; w < wordCount; w++) {
        words.push(LOREM_WORDS[Math.floor(random() * LOREM_WORDS.length)] ?? "lorem");
      }
      const sentence = words.join(" ");
      sentences.push(sentence.charAt(0).toUpperCase() + sentence.slice(1) + ".");
    }
    result.push(sentences.join(" "));
  }
  return result.join("\n\n");
}

export interface CleanTextOptions {
  collapseSpaces: boolean;
  trimLines: boolean;
  removeEmptyLines: boolean;
  stripHtml: boolean;
}

export const DEFAULT_CLEAN_OPTIONS: CleanTextOptions = {
  collapseSpaces: true,
  trimLines: true,
  removeEmptyLines: true,
  stripHtml: false,
};

export function cleanText(input: string, options: CleanTextOptions = DEFAULT_CLEAN_OPTIONS): string {
  let text = input.replace(/\r\n/g, "\n");
  if (options.stripHtml) text = text.replace(/<[^>]*>/g, " ");
  if (options.collapseSpaces) text = text.replace(/[ \t]+/g, " ");
  let lines = text.split("\n");
  if (options.trimLines) lines = lines.map((line) => line.trim());
  if (options.removeEmptyLines) lines = lines.filter((line) => line.length > 0);
  return lines.join("\n");
}

export interface DuplicateLineOptions {
  caseSensitive: boolean;
  trim: boolean;
}

export function removeDuplicateLines(
  input: string,
  options: DuplicateLineOptions = { caseSensitive: true, trim: true },
): { text: string; removed: number; kept: number } {
  const lines = input.split(/\r?\n/);
  const seen = new Set<string>();
  const kept: string[] = [];
  for (const raw of lines) {
    const line = options.trim ? raw.trim() : raw;
    const key = options.caseSensitive ? line : line.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    kept.push(line);
  }
  return { text: kept.join("\n"), removed: lines.length - kept.length, kept: kept.length };
}

export interface FormatTextOptions {
  trimLines: boolean;
  removeEmptyLines: boolean;
  sort: "none" | "asc" | "desc";
  reverse: boolean;
}

export function formatText(input: string, options: FormatTextOptions): string {
  let lines = input.replace(/\r\n/g, "\n").split("\n");
  if (options.trimLines) lines = lines.map((line) => line.trim());
  if (options.removeEmptyLines) lines = lines.filter((line) => line.length > 0);
  if (options.sort === "asc") lines = [...lines].sort((x, y) => x.localeCompare(y));
  if (options.sort === "desc") lines = [...lines].sort((x, y) => y.localeCompare(x));
  if (options.reverse) lines = [...lines].reverse();
  return lines.join("\n");
}

// ── Slug generator ────────────────────────────────────────────
export type SlugSeparator = "-" | "_";

export interface SlugOptions {
  separator?: SlugSeparator;
  maxLength?: number;
}

function stripSeparator(value: string, separator: string): string {
  let text = value;
  while (text.startsWith(separator)) text = text.slice(1);
  while (text.endsWith(separator)) text = text.slice(0, -1);
  return text;
}

/**
 * Builds a URL-safe slug: accents are folded, punctuation is dropped and
 * every run of other characters becomes one separator.
 */
export function slugify(input: string, options: SlugOptions = {}): string {
  const separator = options.separator === "_" ? "_" : "-";
  const maxLength = Math.min(200, Math.max(1, Math.floor(options.maxLength ?? 80)));
  const base = stripSeparator(
    input
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/&/g, " and ")
      .replace(/['\u2019]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, separator),
    separator,
  );
  if (base.length <= maxLength) return base;
  const cut = base.slice(0, maxLength);
  const lastSeparator = cut.lastIndexOf(separator);
  const trimmed = lastSeparator > 0 ? cut.slice(0, lastSeparator) : cut;
  return stripSeparator(trimmed, separator);
}

// ── Find and replace ──────────────────────────────────────────
export interface FindReplaceOptions {
  caseSensitive: boolean;
  regex: boolean;
  wholeWord: boolean;
}

export function buildSearchRegex(find: string, options: FindReplaceOptions): RegExp {
  if (find === "") throw new Error("Enter the text or pattern to find.");
  const escaped = find.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  let pattern = options.regex ? find : escaped;
  if (options.wholeWord) {
    pattern = `(?<![\\p{L}\\p{N}_])(?:${pattern})(?![\\p{L}\\p{N}_])`;
  }
  try {
    return new RegExp(pattern, options.caseSensitive ? "gu" : "giu");
  } catch (error) {
    throw new Error(`Invalid regular expression: ${(error as Error).message}`);
  }
}

/**
 * Replaces every match and reports how many replacements were made.
 * In regex mode the replacement may use $1, $<name> and $& references.
 */
export function findAndReplace(
  input: string,
  find: string,
  replacement: string,
  options: FindReplaceOptions = { caseSensitive: false, regex: false, wholeWord: false },
): { output: string; count: number } {
  const regex = buildSearchRegex(find, options);
  const count = [...input.matchAll(regex)].length;
  const output = options.regex
    ? input.replace(regex, replacement)
    : input.replace(regex, () => replacement);
  return { output, count };
}

// ── Readability ───────────────────────────────────────────────
export function countSyllables(word: string): number {
  const cleaned = word.toLowerCase().replace(/[^a-z]/g, "");
  if (cleaned === "") return 0;
  if (cleaned.length <= 3) return 1;
  const trimmed = cleaned.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").replace(/^y/, "");
  const groups = trimmed.match(/[aeiouy]{1,2}/g);
  return Math.max(1, groups ? groups.length : 1);
}

export interface ReadabilityStats {
  words: number;
  sentences: number;
  syllables: number;
  wordsPerSentence: number;
  syllablesPerWord: number;
  readingEase: number;
  gradeLevel: number;
  level: string;
}

function describeLevel(score: number): string {
  if (score >= 90) return "Very easy (about 5th grade)";
  if (score >= 80) return "Easy (about 6th grade)";
  if (score >= 70) return "Fairly easy (about 7th grade)";
  if (score >= 60) return "Plain English (8th to 9th grade)";
  if (score >= 50) return "Fairly hard (10th to 12th grade)";
  if (score >= 30) return "Difficult (college level)";
  return "Very difficult (graduate level)";
}

/**
 * Flesch Reading Ease and Flesch-Kincaid grade level.
 * Syllables are estimated with a vowel-group rule, so treat the score as an estimate.
 */
export function readability(input: string): ReadabilityStats {
  const words = input.trim()
    ? input
        .trim()
        .split(/\s+/u)
        .map((word) => word.replace(/[^\p{L}\p{N}'-]/gu, ""))
        .filter(Boolean)
    : [];
  const sentences = input
    .split(/[.!?]+(?:\s+|$)/u)
    .map((sentence) => sentence.trim())
    .filter(Boolean).length;
  const wordCount = words.length;
  const sentenceCount = Math.max(1, sentences);
  const syllables = words.reduce((total, word) => total + countSyllables(word), 0);

  if (wordCount === 0) {
    return {
      words: 0,
      sentences: 0,
      syllables: 0,
      wordsPerSentence: 0,
      syllablesPerWord: 0,
      readingEase: 0,
      gradeLevel: 0,
      level: "Add text to see a reading level",
    };
  }

  const wordsPerSentence = wordCount / sentenceCount;
  const syllablesPerWord = syllables / wordCount;
  const readingEase = 206.835 - 1.015 * wordsPerSentence - 84.6 * syllablesPerWord;
  const gradeLevel = 0.39 * wordsPerSentence + 11.8 * syllablesPerWord - 15.59;
  const roundedEase = Math.round(Math.min(100, Math.max(0, readingEase)) * 10) / 10;

  return {
    words: wordCount,
    sentences,
    syllables,
    wordsPerSentence: Math.round(wordsPerSentence * 10) / 10,
    syllablesPerWord: Math.round(syllablesPerWord * 100) / 100,
    readingEase: roundedEase,
    gradeLevel: Math.round(gradeLevel * 10) / 10,
    level: describeLevel(roundedEase),
  };
}

// ── Word frequency ────────────────────────────────────────────
const STOP_WORDS = new Set(
  "a an and are as at be but by for from had has have he her his i if in into is it its me my no not of on or our she so than that the their them then there these they this to up us was we were what when where which who will with you your".split(
    " ",
  ),
);

export interface WordFrequencyOptions {
  ignoreCase?: boolean;
  ignoreStopWords?: boolean;
  minLength?: number;
}

export interface WordFrequencyEntry {
  word: string;
  count: number;
  share: number;
}

export function wordFrequency(input: string, options: WordFrequencyOptions = {}): WordFrequencyEntry[] {
  const ignoreCase = options.ignoreCase ?? true;
  const minLength = Math.max(1, Math.floor(options.minLength ?? 1));
  const words = input.match(/[\p{L}\p{N}][\p{L}\p{N}'’'-]*/gu) ?? [];
  const counts = new Map<string, number>();
  let total = 0;

  for (const raw of words) {
    const trimmed = raw.replace(/^[-'’]+|[-'’]+$/g, "");
    if (trimmed.length < minLength) continue;
    const key = ignoreCase ? trimmed.toLowerCase() : trimmed;
    if (options.ignoreStopWords && STOP_WORDS.has(key.toLowerCase())) continue;
    counts.set(key, (counts.get(key) ?? 0) + 1);
    total += 1;
  }

  return [...counts.entries()]
    .map(([word, count]) => ({ word, count, share: total === 0 ? 0 : count / total }))
    .sort((a, b) => b.count - a.count || a.word.localeCompare(b.word));
}

// ── Line break remover ────────────────────────────────────────
export type LineBreakMode = "single" | "paragraphs";

export interface LineBreakOptions {
  mode: LineBreakMode;
  collapseSpaces: boolean;
}

export function removeLineBreaks(
  input: string,
  options: LineBreakOptions = { mode: "single", collapseSpaces: true },
): string {
  const normalized = input.replace(/\r\n/g, "\n");
  if (options.mode === "paragraphs") {
    return normalized
      .split(/\n\s*\n/)
      .map((paragraph) => {
        let text = paragraph.replace(/\n/g, " ");
        if (options.collapseSpaces) text = text.replace(/[ \t]+/g, " ");
        return text.trim();
      })
      .filter(Boolean)
      .join("\n\n");
  }
  let text = normalized.replace(/\n/g, " ");
  if (options.collapseSpaces) text = text.replace(/\s+/g, " ");
  return text.trim();
}
