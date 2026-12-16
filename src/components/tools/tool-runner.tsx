"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/primitives";
import { useWorkspace } from "@/features/workspace/store";
import { AI_TOOL_OPTIONS } from "@/modules/ai-tools/prompts";

function ToolLoading() {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading tool">
      <Skeleton className="h-24 w-full" />
      <Skeleton className="h-9 w-36" />
      <Skeleton className="h-32 w-full" />
    </div>
  );
}

const loading = () => <ToolLoading />;

const WordCounterTool = dynamic(() => import("./text-tools").then((m) => m.WordCounterTool), { loading });
const CharacterCounterTool = dynamic(() => import("./text-tools").then((m) => m.CharacterCounterTool), { loading });
const CaseConverterTool = dynamic(() => import("./text-tools").then((m) => m.CaseConverterTool), { loading });
const TextDiffTool = dynamic(() => import("./text-tools").then((m) => m.TextDiffTool), { loading });
const LoremIpsumTool = dynamic(() => import("./text-tools").then((m) => m.LoremIpsumTool), { loading });
const TextCleanerTool = dynamic(() => import("./text-tools").then((m) => m.TextCleanerTool), { loading });
const DuplicateLineRemoverTool = dynamic(() => import("./text-tools").then((m) => m.DuplicateLineRemoverTool), { loading });
const TextFormatterTool = dynamic(() => import("./text-tools").then((m) => m.TextFormatterTool), { loading });
const SlugGeneratorTool = dynamic(() => import("./text-tools").then((m) => m.SlugGeneratorTool), { loading });
const FindReplaceTool = dynamic(() => import("./text-tools").then((m) => m.FindReplaceTool), { loading });
const ReadabilityTool = dynamic(() => import("./text-tools").then((m) => m.ReadabilityTool), { loading });
const WordFrequencyTool = dynamic(() => import("./text-tools").then((m) => m.WordFrequencyTool), { loading });
const RemoveLineBreaksTool = dynamic(() => import("./text-tools").then((m) => m.RemoveLineBreaksTool), { loading });

const JsonFormatterTool = dynamic(() => import("./developer-tools").then((m) => m.JsonFormatterTool), { loading });
const Base64Tool = dynamic(() => import("./developer-tools").then((m) => m.Base64Tool), { loading });
const UuidTool = dynamic(() => import("./developer-tools").then((m) => m.UuidTool), { loading });
const RegexTesterTool = dynamic(() => import("./developer-tools").then((m) => m.RegexTesterTool), { loading });
const HashGeneratorTool = dynamic(() => import("./developer-tools").then((m) => m.HashGeneratorTool), { loading });
const UrlEncoderTool = dynamic(() => import("./developer-tools").then((m) => m.UrlEncoderTool), { loading });
const JwtDecoderTool = dynamic(() => import("./developer-tools").then((m) => m.JwtDecoderTool), { loading });
const TimestampConverterTool = dynamic(() => import("./developer-tools").then((m) => m.TimestampConverterTool), { loading });
const XmlFormatterTool = dynamic(() => import("./developer-tools").then((m) => m.XmlFormatterTool), { loading });
const CsvToJsonTool = dynamic(() => import("./developer-tools").then((m) => m.CsvToJsonTool), { loading });
const JsonToCsvTool = dynamic(() => import("./developer-tools").then((m) => m.JsonToCsvTool), { loading });
const NumberBaseConverterTool = dynamic(() => import("./developer-tools").then((m) => m.NumberBaseConverterTool), { loading });
const UrlParserTool = dynamic(() => import("./developer-tools").then((m) => m.UrlParserTool), { loading });

const PercentageCalculatorTool = dynamic(() => import("./calculator-tools").then((m) => m.PercentageCalculatorTool), { loading });
const AgeCalculatorTool = dynamic(() => import("./calculator-tools").then((m) => m.AgeCalculatorTool), { loading });
const UnitConverterTool = dynamic(() => import("./calculator-tools").then((m) => m.UnitConverterTool), { loading });
const ScientificCalculatorTool = dynamic(() => import("./calculator-tools").then((m) => m.ScientificCalculatorTool), { loading });
const StatisticsCalculatorTool = dynamic(() => import("./calculator-tools").then((m) => m.StatisticsCalculatorTool), { loading });
const DataStorageConverterTool = dynamic(() => import("./calculator-tools").then((m) => m.DataStorageConverterTool), { loading });

const ImageCompressorTool = dynamic(() => import("./image-tools").then((m) => m.ImageCompressorTool), { loading });
const ImageResizerTool = dynamic(() => import("./image-tools").then((m) => m.ImageResizerTool), { loading });
const ImageFormatConverterTool = dynamic(() => import("./image-tools").then((m) => m.ImageFormatConverterTool), { loading });
const ColorPickerTool = dynamic(() => import("./image-tools").then((m) => m.ColorPickerTool), { loading });
const PaletteGeneratorTool = dynamic(() => import("./image-tools").then((m) => m.PaletteGeneratorTool), { loading });
const QrCodeGeneratorTool = dynamic(() => import("./image-tools").then((m) => m.QrCodeGeneratorTool), { loading });

const PomodoroTool = dynamic(() => import("./productivity-tools").then((m) => m.PomodoroTool), { loading });
const TodoTool = dynamic(() => import("./productivity-tools").then((m) => m.TodoTool), { loading });
const NotesTool = dynamic(() => import("./productivity-tools").then((m) => m.NotesTool), { loading });
const WorldClockTool = dynamic(() => import("./productivity-tools").then((m) => m.WorldClockTool), { loading });

const PdfMergerTool = dynamic(() => import("./file-tools").then((m) => m.PdfMergerTool), { loading });
const ImageToPdfTool = dynamic(() => import("./file-tools").then((m) => m.ImageToPdfTool), { loading });

const PasswordGeneratorTool = dynamic(() => import("./personal-tools").then((m) => m.PasswordGeneratorTool), { loading });
const RandomNumberGeneratorTool = dynamic(() => import("./personal-tools").then((m) => m.RandomNumberGeneratorTool), { loading });
const DecisionPickerTool = dynamic(() => import("./personal-tools").then((m) => m.RandomDecisionPickerTool), { loading });

const DiscountCalculatorTool = dynamic(() => import("./finance-tools").then((m) => m.DiscountCalculatorTool), { loading });
const SplitBillCalculatorTool = dynamic(() => import("./finance-tools").then((m) => m.SplitBillCalculatorTool), { loading });
const SavingsCalculatorTool = dynamic(() => import("./finance-tools").then((m) => m.SavingsCalculatorTool), { loading });

const LoanCalculatorTool = dynamic(() => import("./finance-tools").then((m) => m.LoanCalculatorTool), { loading });

const PdfOrganizerTool = dynamic(() => import("./pdf-organizer-tool").then((m) => m.PdfOrganizerTool), { loading });
const InvoiceTool = dynamic(() => import("./invoice-tool").then((m) => m.InvoiceTool), { loading });
const SignatureMakerTool = dynamic(() => import("./premium-tools").then((m) => m.SignatureMakerTool), { loading });
const ScreenRecorderTool = dynamic(() => import("./premium-tools").then((m) => m.ScreenRecorderTool), { loading });
const TextToSpeechTool = dynamic(() => import("./premium-tools").then((m) => m.TextToSpeechTool), { loading });

const AiUtilityTool = dynamic(() => import("./ai-tools").then((m) => m.AiUtilityTool), { loading });

type Runner = React.ComponentType<{ slug?: string; toolName?: string }>;

/** AI tools share one panel, so each slug gets a small wrapper with its label. */
function aiRunner(slug: string): Runner {
  return function AiToolRunner({ toolName }: { slug?: string; toolName?: string }) {
    return <AiUtilityTool slug={slug} toolName={toolName ?? "AI tool"} />;
  };
}

const RUNNERS: Record<string, Runner> = {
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
  "percentage-calculator": PercentageCalculatorTool,
  "age-calculator": AgeCalculatorTool,
  "unit-converter": UnitConverterTool,
  "scientific-calculator": ScientificCalculatorTool,
  "statistics-calculator": StatisticsCalculatorTool,
  "data-storage-converter": DataStorageConverterTool,
  "image-compressor": ImageCompressorTool,
  "image-resizer": ImageResizerTool,
  "image-format-converter": ImageFormatConverterTool,
  "color-picker": ColorPickerTool,
  "color-palette-generator": PaletteGeneratorTool,
  "qr-code-generator": QrCodeGeneratorTool,
  "pomodoro-timer": PomodoroTool,
  "todo-manager": TodoTool,
  "notes-manager": NotesTool,
  "world-clock": WorldClockTool,
  "pdf-merger": PdfMergerTool,
  "image-to-pdf": ImageToPdfTool,
  "password-generator": PasswordGeneratorTool,
  "random-number-generator": RandomNumberGeneratorTool,
  "random-decision-picker": DecisionPickerTool,
  "discount-calculator": DiscountCalculatorTool,
  "split-bill-calculator": SplitBillCalculatorTool,
  "savings-calculator": SavingsCalculatorTool,
  "pdf-page-organizer": PdfOrganizerTool,
  "invoice-generator": InvoiceTool,
  "signature-maker": SignatureMakerTool,
  "screen-recorder": ScreenRecorderTool,
  "text-to-speech": TextToSpeechTool,
  "loan-calculator": LoanCalculatorTool,
  "ai-summarizer": aiRunner("ai-summarizer"),
  "ai-translator": aiRunner("ai-translator"),
  "ai-email-writer": aiRunner("ai-email-writer"),
  "ai-content-rewriter": aiRunner("ai-content-rewriter"),
};

export function ToolRunner({ slug, toolName }: { slug: string; toolName: string }) {
  const { recordRecent } = useWorkspace();

  React.useEffect(() => {
    recordRecent(slug);
    // recordRecent is stable for the lifetime of the provider state setter.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const Runner = RUNNERS[slug];
  if (typeof window === "undefined") {
    return <div aria-busy="true" aria-label="Loading tool" className="rounded-xl border border-border bg-card p-6">Loading tool…</div>;
  }
  if (!Runner) {
    return (
      <div className="rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground">
        This tool is listed but has not been released yet. Please check back soon.
      </div>
    );
  }
  if (slug in AI_TOOL_OPTIONS) {
    return <Runner slug={slug} toolName={toolName} />;
  }
  return <Runner />;
}
