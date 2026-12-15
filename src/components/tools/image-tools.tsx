"use client";

import * as React from "react";
import QRCode from "qrcode";
import { Check, Download, ImagePlus, Upload } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { CopyButton, EmptyState } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";
import { formatBytes, validateUploadInBrowser } from "@/lib/security/uploads";
import {
  convertImageFile,
  IMAGE_INPUT_POLICY,
  readImageDimensions,
  replaceExtension,
  type ImageOutputMime,
} from "@/modules/image-tools/client";
import {
  contrastRatio,
  generatePalette,
  hexToRgb,
  PALETTE_MODES,
  rgbToHex,
  rgbToHsl,
  type PaletteMode,
} from "@/modules/image-tools/color";
import { ErrorAlert, Field } from "./shared";

function FileInput({
  id,
  label,
  accept,
  onChange,
  hint,
}: {
  id: string;
  label: string;
  accept: string;
  onChange: (file: File | null) => void;
  hint?: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        type="file"
        accept={accept}
        onChange={(event) => onChange(event.target.files?.[0] ?? null)}
        className="block w-full cursor-pointer rounded-lg border border-input bg-card text-sm text-muted-foreground shadow-sm file:mr-3 file:cursor-pointer file:rounded-l-lg file:border-0 file:bg-muted file:px-4 file:py-2 file:text-sm file:font-medium file:text-foreground hover:file:bg-muted/70"
      />
      <p className="text-xs text-muted-foreground">{hint ?? "PNG, JPG, WebP or GIF · up to 25 MB · processed on your device."}</p>
    </div>
  );
}

function useObjectUrl(blob: Blob | null): string | null {
  const url = React.useMemo(() => (blob ? URL.createObjectURL(blob) : null), [blob]);
  React.useEffect(() => {
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [url]);
  return url;
}

interface ImageResult {
  blob: Blob;
  url: string;
  name: string;
  width: number;
  height: number;
}

function ResultPreview({ result }: { result: ImageResult }) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-3">
        <div className="text-sm">
          <p className="font-medium">{result.name}</p>
          <p className="text-xs text-muted-foreground">
            {result.width} × {result.height} px · {formatBytes(result.blob.size)}
          </p>
        </div>
        <a href={result.url} download={result.name} className={cn(buttonVariants({ size: "sm" }), "no-underline")}>
          <Download aria-hidden="true" />
          Download
        </a>
      </div>
      <div className="overflow-hidden rounded-xl border border-border bg-[repeating-conic-gradient(var(--muted)_0%_25%,transparent_0%_50%)] bg-[length:20px_20px] p-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={result.url} alt={`Preview of ${result.name}`} className="mx-auto max-h-80 rounded-lg object-contain" />
      </div>
    </div>
  );
}

export function ImageCompressorTool() {
  const [source, setSource] = React.useState<File | null>(null);
  const [format, setFormat] = React.useState<ImageOutputMime>("image/webp");
  const [quality, setQuality] = React.useState(75);
  const [result, setResult] = React.useState<ImageResult | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const resultUrl = useObjectUrl(result?.blob ?? null);

  async function chooseFile(file: File | null) {
    setResult(null);
    setError(null);
    if (!file) {
      setSource(null);
      return;
    }
    const validation = await validateUploadInBrowser(file, IMAGE_INPUT_POLICY);
    if (!validation.ok) {
      setSource(null);
      setError(validation.error);
      return;
    }
    setSource(file);
  }

  async function compress() {
    if (!source) return;
    setBusy(true);
    setError(null);
    try {
      const converted = await convertImageFile(source, { mime: format, quality: quality / 100 });
      const extension = format === "image/webp" ? "webp" : format === "image/png" ? "png" : "jpg";
      setResult({
        blob: converted.blob,
        url: "",
        name: replaceExtension(source.name, extension),
        width: converted.width,
        height: converted.height,
      });
    } catch (err) {
      setError((err as Error).message);
      setResult(null);
    } finally {
      setBusy(false);
    }
  }

  const displayResult = result && resultUrl ? { ...result, url: resultUrl } : null;
  const saved = source && result ? source.size - result.blob.size : 0;

  return (
    <div className="space-y-4">
      <FileInput id="compress-file" label="Image file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={chooseFile} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Output format" htmlFor="compress-format" hint="WebP usually gives the smallest photos.">
          <Select id="compress-format" value={format} onChange={(event) => { setFormat(event.target.value as ImageOutputMime); setResult(null); }}>
            <option value="image/webp">WebP (recommended)</option>
            <option value="image/jpeg">JPEG</option>
            <option value="image/png">PNG (lossless, ignores quality)</option>
          </Select>
        </Field>
        <Field label={`Quality: ${quality}%`} htmlFor="compress-quality" hint={format === "image/png" ? "PNG is lossless, so quality has no effect." : "Lower quality means a smaller file."}>
          <input
            id="compress-quality"
            type="range"
            min={10}
            max={100}
            step={5}
            value={quality}
            disabled={format === "image/png"}
            onChange={(event) => { setQuality(Number(event.target.value)); setResult(null); }}
            className="h-9 w-full accent-[var(--primary)] disabled:opacity-50"
          />
        </Field>
      </div>
      <ErrorAlert message={error} />
      {source ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-3 text-sm">
          <span className="truncate font-medium">{source.name} · {formatBytes(source.size)}</span>
          <Button onClick={compress} disabled={busy}>
            {busy ? "Compressing…" : "Compress image"}
          </Button>
        </div>
      ) : null}
      {displayResult && source ? (
        <>
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-border bg-card p-3.5"><p className="text-xs uppercase tracking-wider text-muted-foreground">Before</p><p className="mt-1 text-lg font-semibold tabular-nums">{formatBytes(source.size)}</p></div>
            <div className="rounded-xl border border-border bg-card p-3.5"><p className="text-xs uppercase tracking-wider text-muted-foreground">After</p><p className="mt-1 text-lg font-semibold tabular-nums text-primary">{formatBytes(result?.blob.size ?? 0)}</p></div>
            <div className="rounded-xl border border-border bg-card p-3.5"><p className="text-xs uppercase tracking-wider text-muted-foreground">{saved >= 0 ? "Saved" : "Increase"}</p><p className={cn("mt-1 text-lg font-semibold tabular-nums", saved >= 0 ? "text-success" : "text-warning")}>{source.size > 0 ? Math.abs(Math.round((saved / source.size) * 100)) : 0}%</p></div>
          </div>
          {saved < 0 ? <p className="text-xs text-muted-foreground">The output is larger than the original. Try WebP or a lower quality.</p> : null}
          <ResultPreview result={displayResult} />
        </>
      ) : null}
    </div>
  );
}

export function ImageResizerTool() {
  const [source, setSource] = React.useState<File | null>(null);
  const [original, setOriginal] = React.useState<{ width: number; height: number } | null>(null);
  const [width, setWidth] = React.useState("");
  const [height, setHeight] = React.useState("");
  const [lock, setLock] = React.useState(true);
  const [format, setFormat] = React.useState<ImageOutputMime>("image/png");
  const [result, setResult] = React.useState<ImageResult | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const resultUrl = useObjectUrl(result?.blob ?? null);

  async function chooseFile(file: File | null) {
    setResult(null);
    setError(null);
    setOriginal(null);
    setSource(null);
    if (!file) return;
    const validation = await validateUploadInBrowser(file, IMAGE_INPUT_POLICY);
    if (!validation.ok) {
      setError(validation.error);
      return;
    }
    try {
      const dims = await readImageDimensions(file);
      setSource(file);
      setOriginal(dims);
      setWidth(String(dims.width));
      setHeight(String(dims.height));
      setFormat(file.type === "image/jpeg" ? "image/jpeg" : "image/png");
    } catch (err) {
      setError((err as Error).message);
    }
  }

  function changeWidth(value: string) {
    setResult(null);
    setWidth(value);
    if (lock && original) {
      const w = Number(value);
      if (Number.isFinite(w) && w > 0) setHeight(String(Math.max(1, Math.round((w * original.height) / original.width))));
    }
  }

  function changeHeight(value: string) {
    setResult(null);
    setHeight(value);
    if (lock && original) {
      const h = Number(value);
      if (Number.isFinite(h) && h > 0) setWidth(String(Math.max(1, Math.round((h * original.width) / original.height))));
    }
  }

  async function resize() {
    if (!source) return;
    setBusy(true);
    setError(null);
    try {
      const w = Number(width);
      const h = Number(height);
      if (!Number.isInteger(w) || !Number.isInteger(h) || w < 1 || h < 1) throw new Error("Width and height must be whole numbers of at least 1.");
      const converted = await convertImageFile(source, { mime: format, quality: 0.92, width: w, height: h });
      const extension = format === "image/webp" ? "webp" : format === "image/jpeg" ? "jpg" : "png";
      setResult({ blob: converted.blob, url: "", name: replaceExtension(source.name, extension), width: converted.width, height: converted.height });
    } catch (err) {
      setError((err as Error).message);
      setResult(null);
    } finally {
      setBusy(false);
    }
  }

  const displayResult = result && resultUrl ? { ...result, url: resultUrl } : null;

  return (
    <div className="space-y-4">
      <FileInput id="resize-file" label="Image file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={chooseFile} />
      {original ? <p className="text-xs text-muted-foreground">Original size: {original.width} × {original.height} px</p> : null}
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Width (px)" htmlFor="resize-width">
          <Input id="resize-width" type="number" min={1} max={10000} value={width} onChange={(event) => changeWidth(event.target.value)} disabled={!source} />
        </Field>
        <Field label="Height (px)" htmlFor="resize-height">
          <Input id="resize-height" type="number" min={1} max={10000} value={height} onChange={(event) => changeHeight(event.target.value)} disabled={!source} />
        </Field>
        <Field label="Format" htmlFor="resize-format">
          <Select id="resize-format" value={format} onChange={(event) => { setFormat(event.target.value as ImageOutputMime); setResult(null); }} disabled={!source}>
            <option value="image/png">PNG</option>
            <option value="image/jpeg">JPEG</option>
            <option value="image/webp">WebP</option>
          </Select>
        </Field>
      </div>
      <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
        <input type="checkbox" className="size-4 accent-[var(--primary)]" checked={lock} onChange={(event) => setLock(event.target.checked)} />
        Lock aspect ratio
      </label>
      <ErrorAlert message={error} />
      {source ? (
        <Button onClick={resize} disabled={busy}>{busy ? "Resizing…" : "Resize image"}</Button>
      ) : (
        <EmptyState icon={ImagePlus} title="Select an image to start" description="Your image stays on this device. Nothing is uploaded." />
      )}
      {displayResult ? <ResultPreview result={displayResult} /> : null}
    </div>
  );
}

export function ImageFormatConverterTool() {
  const [source, setSource] = React.useState<File | null>(null);
  const [format, setFormat] = React.useState<ImageOutputMime>("image/jpeg");
  const [quality, setQuality] = React.useState(90);
  const [result, setResult] = React.useState<ImageResult | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const resultUrl = useObjectUrl(result?.blob ?? null);

  async function chooseFile(file: File | null) {
    setResult(null);
    setError(null);
    setSource(null);
    if (!file) return;
    const validation = await validateUploadInBrowser(file, IMAGE_INPUT_POLICY);
    if (!validation.ok) {
      setError(validation.error);
      return;
    }
    setSource(file);
    if (file.type === "image/png") setFormat("image/jpeg");
    else setFormat("image/png");
  }

  async function convert() {
    if (!source) return;
    setBusy(true);
    setError(null);
    try {
      const converted = await convertImageFile(source, { mime: format, quality: quality / 100 });
      const extension = format === "image/webp" ? "webp" : format === "image/jpeg" ? "jpg" : "png";
      setResult({ blob: converted.blob, url: "", name: replaceExtension(source.name, extension), width: converted.width, height: converted.height });
    } catch (err) {
      setError((err as Error).message);
      setResult(null);
    } finally {
      setBusy(false);
    }
  }

  const displayResult = result && resultUrl ? { ...result, url: resultUrl } : null;

  return (
    <div className="space-y-4">
      <FileInput id="convert-file" label="Image file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={chooseFile} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Convert to" htmlFor="convert-format">
          <Select id="convert-format" value={format} onChange={(event) => { setFormat(event.target.value as ImageOutputMime); setResult(null); }}>
            <option value="image/jpeg">JPEG (.jpg)</option>
            <option value="image/png">PNG (.png)</option>
            <option value="image/webp">WebP (.webp)</option>
          </Select>
        </Field>
        <Field label={`Quality: ${quality}%`} htmlFor="convert-quality">
          <input id="convert-quality" type="range" min={10} max={100} step={5} value={quality} disabled={format === "image/png"} onChange={(event) => setQuality(Number(event.target.value))} className="h-9 w-full accent-[var(--primary)] disabled:opacity-50" />
        </Field>
      </div>
      <ErrorAlert message={error} />
      {source ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-3 text-sm">
          <span className="truncate font-medium">{source.name} · {formatBytes(source.size)}</span>
          <Button onClick={convert} disabled={busy}>{busy ? "Converting…" : "Convert image"}</Button>
        </div>
      ) : null}
      {displayResult ? <ResultPreview result={displayResult} /> : null}
    </div>
  );
}

export function ColorPickerTool() {
  const [hex, setHex] = React.useState("#8b5cf6");
  const parsed = React.useMemo(() => {
    try {
      const rgb = hexToRgb(hex);
      const normalized = rgbToHex(rgb);
      return { rgb, hsl: rgbToHsl(rgb), normalized, whiteContrast: contrastRatio(normalized, "#ffffff"), blackContrast: contrastRatio(normalized, "#000000") };
    } catch {
      return null;
    }
  }, [hex]);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-[auto_1fr]">
        <div>
          <label htmlFor="color-native" className="mb-1.5 block text-sm font-medium">Pick a color</label>
          <input
            id="color-native"
            type="color"
            value={parsed?.normalized ?? "#8b5cf6"}
            onChange={(event) => setHex(event.target.value)}
            className="h-12 w-full min-w-24 cursor-pointer rounded-lg border border-input bg-card p-1 sm:w-28"
          />
        </div>
        <Field label="HEX value" htmlFor="color-hex" hint="Enter #rgb or #rrggbb.">
          <Input id="color-hex" value={hex} onChange={(event) => setHex(event.target.value)} placeholder="#8b5cf6" spellCheck={false} className="font-mono" />
        </Field>
      </div>
      {!parsed ? <ErrorAlert message="Enter a valid HEX color, for example #8b5cf6 or #f0f." /> : null}
      {parsed ? (
        <>
          <div role="img" className="h-24 rounded-xl border border-border" style={{ backgroundColor: parsed.normalized }} aria-label={`Color preview ${parsed.normalized}`} />
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              ["HEX", parsed.normalized],
              ["RGB", `rgb(${parsed.rgb.r}, ${parsed.rgb.g}, ${parsed.rgb.b})`],
              ["HSL", `hsl(${parsed.hsl.h}, ${parsed.hsl.s}%, ${parsed.hsl.l}%)`],
            ].map(([label, value]) => (
              <div key={label} className="rounded-xl border border-border bg-card p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</p>
                  <CopyButton value={value ?? ""} size="icon" variant="ghost" label={`Copy ${label}`} />
                </div>
                <p className="mt-1 break-all font-mono text-sm">{value}</p>
              </div>
            ))}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { label: "Text on white", ratio: parsed.whiteContrast, bg: "#ffffff", fg: parsed.normalized },
              { label: "Text on black", ratio: parsed.blackContrast, bg: "#000000", fg: parsed.normalized },
            ].map((item) => (
              <div key={item.label} className="rounded-xl border border-border bg-card p-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">{item.label}</p>
                  <span className="font-mono text-sm">{item.ratio.toFixed(2)} : 1</span>
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  AA normal text {item.ratio >= 4.5 ? "passes" : "fails"} · AA large text {item.ratio >= 3 ? "passes" : "fails"} · AAA normal {item.ratio >= 7 ? "passes" : "fails"}
                </p>
                <div className="mt-3 rounded-lg px-3 py-2 text-sm font-medium" style={{ backgroundColor: item.bg, color: item.fg }}>
                  Sample text contrast preview
                </div>
              </div>
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}

export function PaletteGeneratorTool() {
  const [hex, setHex] = React.useState("#8b5cf6");
  const [mode, setMode] = React.useState<PaletteMode>("shades");
  const [copied, setCopied] = React.useState<string | null>(null);

  const palette = React.useMemo(() => {
    try {
      return { colors: generatePalette(hex, mode) } as const;
    } catch (error) {
      return { error: (error as Error).message } as const;
    }
  }, [hex, mode]);

  const colors: string[] = "colors" in palette && palette.colors ? palette.colors : [];
  const css = colors.map((color, index) => `  --color-${index + 1}: ${color};`).join("\n");

  async function copyColor(color: string) {
    try {
      await navigator.clipboard.writeText(color);
      setCopied(color);
      window.setTimeout(() => setCopied(null), 1200);
    } catch {
      setCopied(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-[auto_1fr_1fr]">
        <div>
          <label htmlFor="palette-native" className="mb-1.5 block text-sm font-medium">Base color</label>
          <input id="palette-native" type="color" value={/^#[0-9a-fA-F]{6}$/.test(hex) ? hex : "#8b5cf6"} onChange={(event) => setHex(event.target.value)} className="h-9 w-full min-w-16 cursor-pointer rounded-lg border border-input bg-card p-1" />
        </div>
        <Field label="HEX value" htmlFor="palette-hex">
          <Input id="palette-hex" value={hex} onChange={(event) => setHex(event.target.value)} className="font-mono" spellCheck={false} />
        </Field>
        <Field label="Palette style" htmlFor="palette-mode">
          <Select id="palette-mode" value={mode} onChange={(event) => setMode(event.target.value as PaletteMode)}>
            {PALETTE_MODES.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
          </Select>
        </Field>
      </div>
      {"error" in palette ? <ErrorAlert message={palette.error} /> : null}
      {colors.length > 0 ? (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {colors.map((color, index) => (
              <button
                key={`${color}-${index}`}
                type="button"
                onClick={() => copyColor(color)}
                className="group overflow-hidden rounded-xl border border-border bg-card text-left transition-transform hover:-translate-y-0.5"
                aria-label={`Copy color ${color}`}
              >
                <span className="block h-24 w-full" style={{ backgroundColor: color }} />
                <span className="flex items-center justify-between gap-2 px-3 py-2 font-mono text-xs">
                  {color.toUpperCase()}
                  {copied === color ? <Check aria-hidden="true" className="size-3.5 text-success" /> : null}
                </span>
              </button>
            ))}
          </div>
          <div className="overflow-hidden rounded-xl border border-border bg-card">
            <div className="flex items-center justify-between border-b border-border bg-muted/40 px-3 py-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">CSS variables</span>
              <CopyButton value={`:root {\n${css}\n}`} size="sm" variant="ghost" label="Copy CSS" />
            </div>
            <pre className="overflow-auto p-4 font-mono text-xs">{`:root {\n${css}\n}`}</pre>
          </div>
        </>
      ) : null}
    </div>
  );
}

function escapeWifi(value: string): string {
  return value.replace(/([\\;,":])/g, "\\$1");
}

export function QrCodeGeneratorTool() {
  const [kind, setKind] = React.useState<"url" | "text" | "wifi">("url");
  const [url, setUrl] = React.useState("");
  const [text, setText] = React.useState("");
  const [ssid, setSsid] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [encryption, setEncryption] = React.useState<"WPA" | "WEP" | "nopass">("WPA");
  const [size, setSize] = React.useState(320);
  const [dark, setDark] = React.useState("#09090b");
  const [light, setLight] = React.useState("#ffffff");
  const [dataUrl, setDataUrl] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  async function generate() {
    setBusy(true);
    setError(null);
    try {
      let content: string;
      if (kind === "url") {
        const trimmed = url.trim();
        if (!trimmed) throw new Error("Enter a URL.");
        content = /^[a-z][a-z0-9+.-]*:/i.test(trimmed) ? trimmed : `https://${trimmed}`;
        try {
          new URL(content);
        } catch {
          throw new Error("Enter a valid URL, for example https://example.com.");
        }
      } else if (kind === "text") {
        content = text.trim();
        if (!content) throw new Error("Enter some text to encode.");
      } else {
        if (!ssid.trim()) throw new Error("Enter the Wi-Fi network name (SSID).");
        content = `WIFI:T:${encryption};S:${escapeWifi(ssid.trim())};${encryption === "nopass" ? "" : `P:${escapeWifi(password)};`};`;
      }
      if (content.length > 1500) throw new Error("Content is too long for a reliable QR code (limit ~1,500 characters).");
      const next = await QRCode.toDataURL(content, {
        width: size,
        margin: 2,
        errorCorrectionLevel: "M",
        color: { dark, light },
      });
      setDataUrl(next);
    } catch (err) {
      setError((err as Error).message);
      setDataUrl("");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="qr-kind" className="mb-1.5 block text-sm font-medium">Content type</label>
        <Select id="qr-kind" value={kind} onChange={(event) => { setKind(event.target.value as typeof kind); setDataUrl(""); }} className="sm:w-56">
          <option value="url">Website URL</option>
          <option value="text">Plain text</option>
          <option value="wifi">Wi-Fi network</option>
        </Select>
      </div>
      {kind === "url" ? (
        <Field label="URL" htmlFor="qr-url">
          <Input id="qr-url" value={url} onChange={(event) => setUrl(event.target.value)} placeholder="https://example.com" spellCheck={false} />
        </Field>
      ) : kind === "text" ? (
        <Field label="Text" htmlFor="qr-text">
          <Input id="qr-text" value={text} onChange={(event) => setText(event.target.value)} placeholder="Hello from EVERYDAY" />
        </Field>
      ) : (
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Network name (SSID)" htmlFor="qr-ssid">
            <Input id="qr-ssid" value={ssid} onChange={(event) => setSsid(event.target.value)} placeholder="My Wi-Fi" />
          </Field>
          <Field label="Password" htmlFor="qr-password">
            <Input id="qr-password" value={password} onChange={(event) => setPassword(event.target.value)} disabled={encryption === "nopass"} autoComplete="off" />
          </Field>
          <Field label="Security" htmlFor="qr-enc">
            <Select id="qr-enc" value={encryption} onChange={(event) => setEncryption(event.target.value as typeof encryption)}>
              <option value="WPA">WPA / WPA2 / WPA3</option>
              <option value="WEP">WEP</option>
              <option value="nopass">Open (no password)</option>
            </Select>
          </Field>
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Size" htmlFor="qr-size">
          <Select id="qr-size" value={size} onChange={(event) => setSize(Number(event.target.value))}>
            <option value={256}>256 px</option>
            <option value={320}>320 px</option>
            <option value={512}>512 px</option>
            <option value={1024}>1024 px</option>
          </Select>
        </Field>
        <Field label="Foreground" htmlFor="qr-dark">
          <input id="qr-dark" type="color" value={dark} onChange={(event) => setDark(event.target.value)} className="h-9 w-full cursor-pointer rounded-lg border border-input bg-card p-1" />
        </Field>
        <Field label="Background" htmlFor="qr-light">
          <input id="qr-light" type="color" value={light} onChange={(event) => setLight(event.target.value)} className="h-9 w-full cursor-pointer rounded-lg border border-input bg-card p-1" />
        </Field>
      </div>
      <ErrorAlert message={error} />
      <Button onClick={generate} disabled={busy}><Upload aria-hidden="true" className="rotate-180" />{busy ? "Generating…" : "Generate QR code"}</Button>
      {dataUrl ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-border bg-card p-5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={dataUrl} alt="Generated QR code" width={size} height={size} className="h-auto max-w-full rounded-lg" style={{ width: Math.min(size, 320) }} />
          <a href={dataUrl} download="everyday-qr-code.png" className={cn(buttonVariants({ size: "sm" }), "no-underline")}>
            <Download aria-hidden="true" />
            Download PNG
          </a>
          {kind === "wifi" ? <p className="text-center text-xs text-muted-foreground">The Wi-Fi password is encoded in this image. Share it only with people you trust.</p> : null}
        </div>
      ) : null}
    </div>
  );
}

export const IMAGE_TOOLS = {
  "image-compressor": ImageCompressorTool,
  "image-resizer": ImageResizerTool,
  "image-format-converter": ImageFormatConverterTool,
  "color-picker": ColorPickerTool,
  "color-palette-generator": PaletteGeneratorTool,
  "qr-code-generator": QrCodeGeneratorTool,
} as const;
