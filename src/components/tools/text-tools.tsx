"use client";

import * as React from "react";
import { GitCompare } from "lucide-react";
import { Textarea, Select, Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";
import {
  CASE_MODES,
  cleanText,
  convertCase,
  countText,
  DEFAULT_CLEAN_OPTIONS,
  diffLines,
  findAndReplace,
  formatText,
  generateLoremIpsum,
  readability,
  removeDuplicateLines,
  removeLineBreaks,
  slugify,
  wordFrequency,
  type CaseMode,
  type CleanTextOptions,
  type FormatTextOptions,
  type LineBreakMode,
  type SlugSeparator,
} from "@/modules/text-tools/logic";
import { OutputBox, ErrorAlert, Field, OptionCheckbox, Stat } from "./shared";

function formatReadingTime(minutes: number): string {
  if (minutes <= 0) return "0 min";
  if (minutes < 1) return "< 1 min";
  return `${Math.round(minutes)} min`;
}

export function WordCounterTool() {
  const [text, setText] = React.useState("");
  const stats = React.useMemo(() => countText(text), [text]);

  return (
    <div className="space-y-4">
      <Textarea
        aria-label="Text to count"
        placeholder="Paste or type your text here…"
        className="min-h-52 font-sans text-base"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Words" value={stats.words.toLocaleString()} accent />
        <Stat label="Characters" value={stats.characters.toLocaleString()} />
        <Stat label="No spaces" value={stats.charactersNoSpaces.toLocaleString()} />
        <Stat label="Sentences" value={stats.sentences.toLocaleString()} />
        <Stat label="Paragraphs" value={stats.paragraphs.toLocaleString()} />
        <Stat label="Lines" value={stats.lines.toLocaleString()} />
        <Stat label="Unique words" value={stats.uniqueWords.toLocaleString()} />
        <Stat label="Reading time" value={formatReadingTime(stats.readingTimeMinutes)} hint={`~${formatReadingTime(stats.speakingTimeMinutes)} speaking`} />
      </div>
    </div>
  );
}

const LIMITS = [
  { id: "none", label: "No limit", max: 0 },
  { id: "x", label: "X / Twitter post", max: 280 },
  { id: "sms", label: "SMS", max: 160 },
  { id: "seo-title", label: "SEO title", max: 60 },
  { id: "meta", label: "Meta description", max: 160 },
  { id: "instagram", label: "Instagram caption", max: 2200 },
];

export function CharacterCounterTool() {
  const [text, setText] = React.useState("");
  const [limitId, setLimitId] = React.useState("none");
  const stats = React.useMemo(() => countText(text), [text]);
  const limit = LIMITS.find((l) => l.id === limitId) ?? LIMITS[0]!;
  const remaining = limit.max > 0 ? limit.max - stats.characters : null;

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="Characters" value={stats.characters.toLocaleString()} accent />
        <Stat label="Characters (no spaces)" value={stats.charactersNoSpaces.toLocaleString()} />
        <Stat label="Words" value={stats.words.toLocaleString()} />
      </div>
      <Field label="Character limit presets" htmlFor="char-limit">
        <Select id="char-limit" value={limitId} onChange={(event) => setLimitId(event.target.value)}>
          {LIMITS.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
              {item.max > 0 ? ` (${item.max})` : ""}
            </option>
          ))}
        </Select>
      </Field>
      {remaining !== null ? (
        <div
          className={cn(
            "rounded-lg border p-3 text-sm font-medium",
            remaining < 0
              ? "border-destructive/30 bg-destructive/10 text-destructive"
              : "border-border bg-muted/50 text-foreground",
          )}
          role="status"
        >
          {remaining < 0
            ? `${Math.abs(remaining).toLocaleString()} characters over the ${limit.max} limit`
            : `${remaining.toLocaleString()} characters remaining of ${limit.max}`}
        </div>
      ) : null}
      <Textarea
        aria-label="Text to count characters"
        placeholder="Type or paste text to count characters…"
        className="min-h-48 text-base"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
    </div>
  );
}

export function CaseConverterTool() {
  const [text, setText] = React.useState("");
  const [mode, setMode] = React.useState<CaseMode>("upper");
  const output = React.useMemo(() => (text ? convertCase(text, mode) : ""), [text, mode]);

  return (
    <div className="space-y-4">
      <Textarea
        aria-label="Text to convert"
        placeholder="Paste the text you want to convert…"
        className="min-h-40"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <div className="flex flex-wrap gap-2" role="group" aria-label="Case style">
        {CASE_MODES.map((item) => (
          <Button
            key={item.id}
            size="sm"
            variant={mode === item.id ? "default" : "outline"}
            aria-pressed={mode === item.id}
            onClick={() => setMode(item.id)}
          >
            {item.label}
          </Button>
        ))}
      </div>
      <OutputBox value={output} label={`Result · ${CASE_MODES.find((m) => m.id === mode)?.label ?? mode}`} filename="converted-text.txt" tool="case-converter" toolName="Case Converter" />
    </div>
  );
}

export function TextDiffTool() {
  const [before, setBefore] = React.useState("");
  const [after, setAfter] = React.useState("");
  const diff = React.useMemo(() => (before || after ? diffLines(before, after) : null), [before, after]);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Original text" htmlFor="diff-before">
          <Textarea
            id="diff-before"
            placeholder="Paste the original version…"
            className="min-h-44 font-mono text-xs"
            value={before}
            onChange={(event) => setBefore(event.target.value)}
          />
        </Field>
        <Field label="New text" htmlFor="diff-after">
          <Textarea
            id="diff-after"
            placeholder="Paste the new version…"
            className="min-h-44 font-mono text-xs"
            value={after}
            onChange={(event) => setAfter(event.target.value)}
          />
        </Field>
      </div>

      {diff ? (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full bg-success/10 px-2.5 py-1 font-medium text-success">+{diff.added} added</span>
            <span className="rounded-full bg-destructive/10 px-2.5 py-1 font-medium text-destructive">−{diff.removed} removed</span>
            <span className="rounded-full bg-muted px-2.5 py-1 font-medium text-muted-foreground">{diff.unchanged} unchanged</span>
            {diff.truncated ? (
              <span className="rounded-full bg-warning/10 px-2.5 py-1 font-medium text-warning">
                Input is very large: shown as full remove + add
              </span>
            ) : null}
          </div>
          <div className="overflow-hidden rounded-xl border border-border bg-card" tabIndex={0} aria-label="Line by line differences">
            <div className="max-h-[28rem] overflow-auto font-mono text-[13px] leading-relaxed">
              {diff.rows.map((row, index) => (
                <div
                  key={index}
                  className={cn(
                    "flex gap-3 border-l-2 px-3 py-0.5",
                    row.type === "added" && "border-success bg-success/10",
                    row.type === "removed" && "border-destructive bg-destructive/10",
                    row.type === "same" && "border-transparent",
                  )}
                >
                  <span aria-hidden="true" className="w-4 shrink-0 select-none text-muted-foreground">
                    {row.type === "added" ? "+" : row.type === "removed" ? "−" : " "}
                  </span>
                  <span className="w-8 shrink-0 select-none text-right text-muted-foreground">
                    {row.type === "added" ? row.bLine : row.aLine}
                  </span>
                  <span className="min-w-0 whitespace-pre-wrap break-words">{row.text || " "}</span>
                  <span className="sr-only">
                    {row.type === "added" ? "Added line" : row.type === "removed" ? "Removed line" : "Unchanged line"}
                  </span>
                </div>
              ))}
              {diff.rows.length === 0 ? <p className="p-4 font-sans text-sm text-muted-foreground">Both sides are empty.</p> : null}
            </div>
          </div>
        </div>
      ) : (
        <EmptyState icon={GitCompare} title="No text to compare yet" description="Paste text into both boxes to see added and removed lines." />
      )}
    </div>
  );
}

export function LoremIpsumTool() {
  const [paragraphs, setParagraphs] = React.useState(3);
  const [sentences, setSentences] = React.useState(4);
  const [startWithLorem, setStartWithLorem] = React.useState(true);
  const [output, setOutput] = React.useState("");

  function generate() {
    setOutput(generateLoremIpsum(paragraphs, sentences, startWithLorem));
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Paragraphs" htmlFor="lorem-paragraphs" hint="1 to 20">
          <Input
            id="lorem-paragraphs"
            type="number"
            min={1}
            max={20}
            value={paragraphs}
            onChange={(event) => setParagraphs(Math.min(20, Math.max(1, Number(event.target.value) || 1)))}
          />
        </Field>
        <Field label="Sentences per paragraph" htmlFor="lorem-sentences" hint="1 to 20">
          <Input
            id="lorem-sentences"
            type="number"
            min={1}
            max={20}
            value={sentences}
            onChange={(event) => setSentences(Math.min(20, Math.max(1, Number(event.target.value) || 1)))}
          />
        </Field>
      </div>
      <OptionCheckbox id="lorem-start" label="Start with the classic “Lorem ipsum dolor sit amet…” sentence" checked={startWithLorem} onChange={setStartWithLorem} />
      <Button onClick={generate}>Generate text</Button>
      <OutputBox value={output} label="Generated text" filename="lorem-ipsum.txt" tool="lorem-ipsum-generator" toolName="Lorem Ipsum Generator" saveTitle={`${paragraphs} paragraphs of Lorem Ipsum`} emptyText="Click Generate text to create placeholder paragraphs." />
    </div>
  );
}

export function TextCleanerTool() {
  const [text, setText] = React.useState("");
  const [options, setOptions] = React.useState<CleanTextOptions>(DEFAULT_CLEAN_OPTIONS);
  const output = React.useMemo(() => (text ? cleanText(text, options) : ""), [text, options]);
  const setOption = (key: keyof CleanTextOptions, value: boolean) => setOptions((o) => ({ ...o, [key]: value }));

  return (
    <div className="space-y-4">
      <Textarea
        aria-label="Text to clean"
        placeholder="Paste messy text here: extra spaces, blank lines, copied formatting…"
        className="min-h-40"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <fieldset className="flex flex-wrap gap-x-6 gap-y-2 rounded-lg border border-border p-3">
        <legend className="px-1 text-xs font-medium text-muted-foreground">Cleaning options</legend>
        <OptionCheckbox label="Collapse extra spaces" checked={options.collapseSpaces} onChange={(v) => setOption("collapseSpaces", v)} />
        <OptionCheckbox label="Trim each line" checked={options.trimLines} onChange={(v) => setOption("trimLines", v)} />
        <OptionCheckbox label="Remove empty lines" checked={options.removeEmptyLines} onChange={(v) => setOption("removeEmptyLines", v)} />
        <OptionCheckbox label="Strip HTML tags" checked={options.stripHtml} onChange={(v) => setOption("stripHtml", v)} />
      </fieldset>
      <OutputBox value={output} label="Cleaned text" filename="cleaned-text.txt" tool="text-cleaner" toolName="Text Cleaner" emptyText="Cleaned text will appear here." />
    </div>
  );
}

export function DuplicateLineRemoverTool() {
  const [text, setText] = React.useState("");
  const [caseSensitive, setCaseSensitive] = React.useState(true);
  const [trim, setTrim] = React.useState(true);
  const result = React.useMemo(
    () => (text ? removeDuplicateLines(text, { caseSensitive, trim }) : { text: "", removed: 0, kept: 0 }),
    [text, caseSensitive, trim],
  );

  return (
    <div className="space-y-4">
      <Textarea
        aria-label="Lines to deduplicate"
        placeholder={"apple\nbanana\napple\ncherry"}
        className="min-h-44 font-mono text-sm"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <div className="flex flex-wrap gap-x-6 gap-y-2">
        <OptionCheckbox label="Case sensitive (Apple ≠ apple)" checked={caseSensitive} onChange={setCaseSensitive} />
        <OptionCheckbox label="Ignore leading and trailing spaces" checked={trim} onChange={setTrim} />
      </div>
      {text ? (
        <p className="text-sm text-muted-foreground" role="status">
          Kept <strong className="text-foreground">{result.kept}</strong> {result.kept === 1 ? "line" : "lines"} · removed{" "}
          <strong className="text-foreground">{result.removed}</strong> {result.removed === 1 ? "duplicate" : "duplicates"}
        </p>
      ) : null}
      <OutputBox value={result.text} label="Unique lines" filename="unique-lines.txt" tool="duplicate-line-remover" toolName="Duplicate Line Remover" emptyText="Your deduplicated list will appear here." />
    </div>
  );
}

const FORMAT_TEMPLATE = "banana\nApple\n  cherry  \n\napple";

export function TextFormatterTool() {
  const [text, setText] = React.useState("");
  const [options, setOptions] = React.useState<FormatTextOptions>({ trimLines: true, removeEmptyLines: true, sort: "asc", reverse: false });
  const output = React.useMemo(() => (text ? formatText(text, options) : ""), [text, options]);

  return (
    <div className="space-y-4">
      <Textarea
        aria-label="Lines to format"
        placeholder={FORMAT_TEMPLATE}
        className="min-h-44 font-mono text-sm"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
        <Field label="Sort order" htmlFor="format-sort">
          <Select
            id="format-sort"
            className="w-44"
            value={options.sort}
            onChange={(event) => setOptions((o) => ({ ...o, sort: event.target.value as FormatTextOptions["sort"] }))}
          >
            <option value="none">Keep original order</option>
            <option value="asc">A → Z</option>
            <option value="desc">Z → A</option>
          </Select>
        </Field>
        <OptionCheckbox label="Trim lines" checked={options.trimLines} onChange={(v) => setOptions((o) => ({ ...o, trimLines: v }))} />
        <OptionCheckbox label="Remove empty lines" checked={options.removeEmptyLines} onChange={(v) => setOptions((o) => ({ ...o, removeEmptyLines: v }))} />
        <OptionCheckbox label="Reverse order" checked={options.reverse} onChange={(v) => setOptions((o) => ({ ...o, reverse: v }))} />
      </div>
      <OutputBox value={output} label="Formatted text" filename="formatted-lines.txt" tool="text-formatter" toolName="Text Formatter" emptyText="Formatted lines will appear here." />
    </div>
  );
}

const SLUG_SAMPLE = "10 Tips for a Better Morning Routine!";

export function SlugGeneratorTool() {
  const [text, setText] = React.useState("");
  const [separator, setSeparator] = React.useState<SlugSeparator>("-");
  const [maxLength, setMaxLength] = React.useState(60);
  const output = React.useMemo(
    () => (text ? slugify(text, { separator, maxLength }) : ""),
    [text, separator, maxLength],
  );
  const unusable = text.trim() !== "" && output === "";

  return (
    <div className="space-y-4">
      <Textarea
        aria-label="Text to turn into a slug"
        placeholder={SLUG_SAMPLE}
        className="min-h-32"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <div className="flex flex-wrap items-end gap-4">
        <Field label="Separator" htmlFor="slug-separator">
          <Select
            id="slug-separator"
            className="w-40"
            value={separator}
            onChange={(event) => setSeparator(event.target.value as SlugSeparator)}
          >
            <option value="-">Hyphen (my-page)</option>
            <option value="_">Underscore (my_page)</option>
          </Select>
        </Field>
        <Field label="Maximum length" htmlFor="slug-length" hint="1 to 200 characters">
          <Input
            id="slug-length"
            type="number"
            min={1}
            max={200}
            className="w-36"
            value={maxLength}
            onChange={(event) => setMaxLength(Math.min(200, Math.max(1, Number(event.target.value) || 1)))}
          />
        </Field>
      </div>
      {unusable ? (
        <ErrorAlert message="This text has no letters or numbers, so it cannot make a slug. Add words first." />
      ) : null}
      <OutputBox
        value={output}
        label={output ? `Slug · ${output.length} characters` : "Slug"}
        mono
        filename="slug.txt"
        tool="slug-generator"
        toolName="Slug Generator"
        emptyText="The URL slug appears here as you type."
      />
    </div>
  );
}

const FIND_REPLACE_SAMPLE = "Meeting on Monday. Send the Monday notes to Ana on Monday.";

export function FindReplaceTool() {
  const [text, setText] = React.useState("");
  const [find, setFind] = React.useState("");
  const [replacement, setReplacement] = React.useState("");
  const [caseSensitive, setCaseSensitive] = React.useState(false);
  const [regex, setRegex] = React.useState(false);
  const [wholeWord, setWholeWord] = React.useState(true);

  const result = React.useMemo(() => {
    if (!text || find === "") return { ok: true as const, output: "", count: 0 };
    try {
      return { ok: true as const, ...findAndReplace(text, find, replacement, { caseSensitive, regex, wholeWord }) };
    } catch (error) {
      return { ok: false as const, error: (error as Error).message };
    }
  }, [text, find, replacement, caseSensitive, regex, wholeWord]);

  return (
    <div className="space-y-4">
      <Textarea
        aria-label="Text to edit"
        placeholder={FIND_REPLACE_SAMPLE}
        className="min-h-40"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Find" htmlFor="find-value" hint={regex ? "Regular expression, for example \\b\\d{3}\\b" : "Plain text, for example Monday"}>
          <Input
            id="find-value"
            className="font-mono text-sm"
            value={find}
            onChange={(event) => setFind(event.target.value)}
            spellCheck={false}
          />
        </Field>
        <Field label="Replace with" htmlFor="replace-value" hint={regex ? "You can use $1 and $& here." : "Leave empty to delete the matches."}>
          <Input
            id="replace-value"
            className="font-mono text-sm"
            value={replacement}
            onChange={(event) => setReplacement(event.target.value)}
            spellCheck={false}
          />
        </Field>
      </div>
      <div className="flex flex-wrap gap-x-6 gap-y-2">
        <OptionCheckbox label="Match case" checked={caseSensitive} onChange={setCaseSensitive} />
        <OptionCheckbox label="Use regular expression" checked={regex} onChange={setRegex} />
        <OptionCheckbox label="Whole words only" checked={wholeWord} onChange={setWholeWord} />
      </div>
      {result.ok ? (
        <p className="text-sm text-muted-foreground" role="status">
          <strong className="text-foreground">{result.count}</strong> {result.count === 1 ? "match" : "matches"}
          {find !== "" && result.count === 0 ? " found. Check the options or the search text." : " replaced."}
        </p>
      ) : (
        <ErrorAlert message={result.error} />
      )}
      <OutputBox
        value={result.ok ? result.output : ""}
        label="Result"
        filename="replaced-text.txt"
        tool="find-and-replace"
        toolName="Find & Replace"
        emptyText="Paste text and enter something to find."
      />
    </div>
  );
}

const READABILITY_SAMPLE =
  "Short sentences are easy to read. Long sentences with many subordinate clauses make a text harder to follow, especially for readers who are new to the subject.";

export function ReadabilityTool() {
  const [text, setText] = React.useState("");
  const stats = React.useMemo(() => readability(text), [text]);

  return (
    <div className="space-y-4">
      <Textarea
        aria-label="Text to score"
        placeholder={READABILITY_SAMPLE}
        className="min-h-52"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Reading ease" value={text.trim() ? stats.readingEase.toFixed(1) : "—"} hint="0 hard · 100 easy" accent />
        <Stat label="Grade level" value={text.trim() ? stats.gradeLevel.toFixed(1) : "—"} hint="US school grade" />
        <Stat label="Words / sentence" value={text.trim() ? stats.wordsPerSentence.toFixed(1) : "—"} />
        <Stat label="Syllables / word" value={text.trim() ? stats.syllablesPerWord.toFixed(2) : "—"} />
        <Stat label="Words" value={stats.words.toLocaleString()} />
        <Stat label="Sentences" value={stats.sentences.toLocaleString()} />
        <Stat label="Syllables" value={stats.syllables.toLocaleString()} />
        <Stat label="Level" value={<span className="text-base">{text.trim() ? stats.level : "—"}</span>} />
      </div>
      <p className="text-xs leading-relaxed text-muted-foreground">
        The scores use the Flesch Reading Ease and Flesch-Kincaid formulas. Syllables are estimated from vowel groups, so treat the
        result as a guide, not an exact measure.
      </p>
    </div>
  );
}

const FREQUENCY_SAMPLE = "The best tool is a simple tool. A simple tool is fast and the best tools are fast.";

export function WordFrequencyTool() {
  const [text, setText] = React.useState("");
  const [ignoreCase, setIgnoreCase] = React.useState(true);
  const [ignoreStopWords, setIgnoreStopWords] = React.useState(false);
  const [minLength, setMinLength] = React.useState(3);
  const entries = React.useMemo(
    () => (text ? wordFrequency(text, { ignoreCase, ignoreStopWords, minLength }) : []),
    [text, ignoreCase, ignoreStopWords, minLength],
  );
  const list = React.useMemo(() => entries.map((entry) => `${entry.word},${entry.count}`).join("\n"), [entries]);
  const hiddenCount = text ? wordFrequency(text, { ignoreCase, ignoreStopWords, minLength: 1 }).length - entries.length : 0;

  return (
    <div className="space-y-4">
      <Textarea
        aria-label="Text for word frequency"
        placeholder={FREQUENCY_SAMPLE}
        className="min-h-44"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
        <OptionCheckbox label="Ignore letter case" checked={ignoreCase} onChange={setIgnoreCase} />
        <OptionCheckbox label="Ignore common words (the, and, of…)" checked={ignoreStopWords} onChange={setIgnoreStopWords} />
        <Field label="Minimum word length" htmlFor="freq-length">
          <Input
            id="freq-length"
            type="number"
            min={1}
            max={20}
            className="w-28"
            value={minLength}
            onChange={(event) => setMinLength(Math.min(20, Math.max(1, Number(event.target.value) || 1)))}
          />
        </Field>
      </div>
      {entries.length > 0 ? (
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Word frequency, most used first</caption>
            <thead className="bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th scope="col" className="px-3 py-2 font-medium">#</th>
                <th scope="col" className="px-3 py-2 font-medium">Word</th>
                <th scope="col" className="px-3 py-2 font-medium">Count</th>
                <th scope="col" className="px-3 py-2 font-medium">Share</th>
              </tr>
            </thead>
            <tbody>
              {entries.slice(0, 25).map((entry, index) => (
                <tr key={entry.word} className="border-t border-border">
                  <td className="px-3 py-1.5 text-muted-foreground">{index + 1}</td>
                  <td className="px-3 py-1.5 font-medium break-all">{entry.word}</td>
                  <td className="px-3 py-1.5 tabular-nums">{entry.count}</td>
                  <td className="px-3 py-1.5 tabular-nums text-muted-foreground">{(entry.share * 100).toFixed(1)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          {text ? "No words match these options. Lower the minimum length or turn off the common word filter." : "Paste text to see which words you use most."}
        </p>
      )}
      {entries.length > 25 ? (
        <p className="text-xs text-muted-foreground">Showing the top 25 of {entries.length.toLocaleString()} words.</p>
      ) : null}
      {hiddenCount > 0 ? (
        <p className="text-xs text-muted-foreground">
          {hiddenCount.toLocaleString()} {hiddenCount === 1 ? "word is" : "words are"} hidden by the minimum length or the common word filter.
        </p>
      ) : null}
      <OutputBox
        value={entries.length > 0 ? `word,count\n${list}` : ""}
        label="Frequency list (CSV)"
        mono
        filename="word-frequency.csv"
        mime="text/csv"
        tool="word-frequency-counter"
        toolName="Word Frequency Counter"
        emptyText="The full list appears here, ready to copy or download."
      />
    </div>
  );
}

const LINE_BREAK_SAMPLE = "This text was\ncopied from a PDF,\nso every line\nends too early.";

export function RemoveLineBreaksTool() {
  const [text, setText] = React.useState("");
  const [mode, setMode] = React.useState<LineBreakMode>("single");
  const [collapseSpaces, setCollapseSpaces] = React.useState(true);
  const output = React.useMemo(
    () => (text ? removeLineBreaks(text, { mode, collapseSpaces }) : ""),
    [text, mode, collapseSpaces],
  );

  return (
    <div className="space-y-4">
      <Textarea
        aria-label="Text with line breaks"
        placeholder={LINE_BREAK_SAMPLE}
        className="min-h-44"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <div className="flex flex-wrap items-end gap-4">
        <Field label="Join lines into" htmlFor="linebreak-mode">
          <Select id="linebreak-mode" className="w-56" value={mode} onChange={(event) => setMode(event.target.value as LineBreakMode)}>
            <option value="single">One single paragraph</option>
            <option value="paragraphs">Keep separate paragraphs</option>
          </Select>
        </Field>
        <OptionCheckbox label="Remove extra spaces" checked={collapseSpaces} onChange={setCollapseSpaces} />
      </div>
      <OutputBox
        value={output}
        label="Text without line breaks"
        filename="no-line-breaks.txt"
        tool="remove-line-breaks"
        toolName="Remove Line Breaks"
        emptyText="The joined text appears here as you type."
      />
    </div>
  );
}

// Re-export to keep a single import surface for the tool runner.
export const TEXT_TOOLS = {
  "word-counter": WordCounterTool,
  "character-counter": CharacterCounterTool,
  "case-converter": CaseConverterTool,
  "text-diff": TextDiffTool,
  "lorem-ipsum-generator": LoremIpsumTool,
  "text-cleaner": TextCleanerTool,
  "duplicate-line-remover": DuplicateLineRemoverTool,
  "text-formatter": TextFormatterTool,
  "slug-generator": SlugGeneratorTool,
  "find-and-replace": FindReplaceTool,
  "readability-checker": ReadabilityTool,
  "word-frequency-counter": WordFrequencyTool,
  "remove-line-breaks": RemoveLineBreaksTool,
} as const;

