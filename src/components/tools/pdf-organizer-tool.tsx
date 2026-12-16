"use client";

import * as React from "react";
import { ArrowDown, ArrowUp, Download, FileStack, RotateCw, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState, Spinner } from "@/components/ui/primitives";
import { downloadBytes } from "@/lib/download";
import { formatBytes } from "@/lib/security/uploads";
import { cn } from "@/lib/utils";
import { inspectPdf, organizePdf, type PdfInfo } from "@/modules/file-tools/pdf-organizer";
import { ErrorAlert, Field } from "./shared";

interface PageItem {
  key: string;
  sourceIndex: number;
  rotation: number;
  width: number;
  height: number;
}

export function PdfOrganizerTool() {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [file, setFile] = React.useState<File | null>(null);
  const [info, setInfo] = React.useState<PdfInfo | null>(null);
  const [pages, setPages] = React.useState<PageItem[]>([]);
  const [busy, setBusy] = React.useState(false);
  const [loadingFile, setLoadingFile] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [done, setDone] = React.useState<string | null>(null);

  async function loadFile(selected: File | undefined) {
    if (!selected) return;
    setError(null);
    setDone(null);
    setLoadingFile(true);
    try {
      const next = await inspectPdf(selected);
      const stamp = Date.now();
      setFile(selected);
      setInfo(next);
      setPages(next.pages.map((page, index) => ({ key: `${stamp}-${index}`, sourceIndex: index, rotation: 0, ...page })));
      if (next.pageCount > 400) setError("This PDF has more than 400 pages. Only the first 400 pages are shown.");
    } catch (err) {
      setFile(null);
      setInfo(null);
      setPages([]);
      setError((err as Error).message);
    } finally {
      setLoadingFile(false);
    }
  }

  function reset() {
    setFile(null);
    setInfo(null);
    setPages([]);
    setError(null);
    setDone(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  function move(index: number, direction: -1 | 1) {
    setPages((current) => {
      const target = index + direction;
      if (target < 0 || target >= current.length) return current;
      const copy = [...current];
      const [item] = copy.splice(index, 1);
      if (item) copy.splice(target, 0, item);
      return copy;
    });
    setDone(null);
  }

  function rotate(key: string) {
    setPages((current) => current.map((page) => (page.key === key ? { ...page, rotation: (page.rotation + 90) % 360 } : page)));
    setDone(null);
  }

  function remove(key: string) {
    setPages((current) => current.filter((page) => page.key !== key));
    setDone(null);
  }

  async function save() {
    if (!file) return;
    setBusy(true);
    setError(null);
    setDone(null);
    try {
      const bytes = await organizePdf(
        file,
        pages.map((page) => ({ sourceIndex: page.sourceIndex, rotation: page.rotation })),
      );
      downloadBytes(bytes, "everyday-organized.pdf");
      setDone(`Saved everyday-organized.pdf with ${pages.length} ${pages.length === 1 ? "page" : "pages"} (${formatBytes(bytes.byteLength)}).`);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="organizer-file" className="text-sm font-medium">
          PDF file
        </label>
        <input
          ref={inputRef}
          id="organizer-file"
          type="file"
          accept="application/pdf,.pdf"
          onChange={(event) => {
            void loadFile(event.target.files?.[0]);
            event.target.value = "";
          }}
          className="block w-full cursor-pointer rounded-lg border border-input bg-card text-sm text-muted-foreground shadow-sm file:mr-3 file:cursor-pointer file:rounded-l-lg file:border-0 file:bg-muted file:px-4 file:py-2 file:text-sm file:font-medium file:text-foreground hover:file:bg-muted/70"
        />
        <p className="text-xs text-muted-foreground">Up to 25 MB. The file is read on this device and never uploaded.</p>
      </div>

      {loadingFile ? (
        <div className="flex items-center gap-2 text-sm text-muted-foreground" role="status">
          <Spinner /> Reading PDF pages…
        </div>
      ) : null}
      <ErrorAlert message={error} />

      {!file || !info ? (
        !loadingFile ? (
          <EmptyState
            icon={FileStack}
            title="Pick a PDF to organize"
            description="Remove pages, change the page order and rotate pages. Then save a clean copy."
          />
        ) : null
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-muted/40 px-4 py-3 text-sm">
            <span className="min-w-0 truncate font-medium">{file.name}</span>
            <span className="text-xs text-muted-foreground">
              {pages.length} of {info.pageCount} {info.pageCount === 1 ? "page" : "pages"} kept · {formatBytes(file.size)}
            </span>
          </div>

          {pages.length === 0 ? (
            <ErrorAlert message="All pages were removed. Keep at least one page to save a PDF." />
          ) : (
            <ol className="grid gap-2">
              {pages.map((page, index) => (
                <li
                  key={page.key}
                  className="flex items-center gap-2 rounded-xl border border-border bg-card p-2.5 shadow-sm sm:gap-3 sm:p-3"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent font-mono text-xs font-semibold text-accent-foreground">
                    {index + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium">
                      Page {page.sourceIndex + 1}
                      {page.rotation !== 0 ? <span className="ml-1.5 text-xs font-normal text-primary">rotated {page.rotation}°</span> : null}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {page.width} × {page.height} pt
                    </span>
                  </span>
                  <div className="flex shrink-0 items-center gap-0.5">
                    <Button variant="ghost" size="icon" onClick={() => move(index, -1)} disabled={index === 0} aria-label={`Move page ${index + 1} up`}>
                      <ArrowUp aria-hidden="true" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => move(index, 1)} disabled={index === pages.length - 1} aria-label={`Move page ${index + 1} down`}>
                      <ArrowDown aria-hidden="true" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => rotate(page.key)} aria-label={`Rotate page ${index + 1} by 90 degrees`} title="Rotate 90°">
                      <RotateCw aria-hidden="true" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => remove(page.key)}
                      disabled={pages.length === 1}
                      aria-label={`Remove page ${index + 1}`}
                      title="Remove page"
                    >
                      <Trash2 aria-hidden="true" />
                    </Button>
                  </div>
                </li>
              ))}
            </ol>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <Button onClick={save} disabled={busy || pages.length === 0 || pages.length > 400}>
              {busy ? <Spinner /> : <Download aria-hidden="true" />}
              {busy ? "Saving…" : "Save PDF"}
            </Button>
            <Button variant="outline" onClick={reset} disabled={busy}>
              <Upload aria-hidden="true" />
              Choose another file
            </Button>
          </div>
          <Field label="Tip" htmlFor="organizer-tip">
            <p id="organizer-tip" className="text-xs leading-relaxed text-muted-foreground">
              Pages are copied into a new PDF. The original file is never changed. Rotated pages turn 90° clockwise each time.
            </p>
          </Field>
        </>
      )}

      {done ? (
        <div className={cn("rounded-lg border border-success/30 bg-success/10 p-3 text-sm")} role="status">
          {done}
        </div>
      ) : null}
    </div>
  );
}
