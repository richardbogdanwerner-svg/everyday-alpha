"use client";

import * as React from "react";
import { ArrowDown, ArrowUp, Download, FileImage, Files, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { EmptyState, Spinner } from "@/components/ui/primitives";
import { formatBytes, validateUploadInBrowser, type UploadPolicy } from "@/lib/security/uploads";
import { downloadBytes } from "@/lib/download";
import { IMAGE_UPLOAD_POLICY, MAX_TOTAL_FILE_BYTES, PDF_UPLOAD_POLICY, imagesToPdf, mergePdfs } from "@/modules/file-tools/pdf";
import { ErrorAlert, Field } from "./shared";

interface QueuedFile {
  id: string;
  file: File;
}

function makeId(file: File, index: number): string {
  return `${file.name}-${file.size}-${file.lastModified}-${index}`;
}

function FileQueue({
  items,
  onMove,
  onRemove,
}: {
  items: QueuedFile[];
  onMove: (index: number, direction: -1 | 1) => void;
  onRemove: (id: string) => void;
}) {
  return (
    <ol className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
      {items.map((item, index) => (
        <li key={item.id} className="flex items-center gap-3 px-3 py-2.5">
          <span className="w-6 shrink-0 text-center font-mono text-xs text-muted-foreground">{index + 1}</span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium">{item.file.name}</span>
            <span className="block text-xs text-muted-foreground">{formatBytes(item.file.size)}</span>
          </span>
          <Button variant="ghost" size="icon" onClick={() => onMove(index, -1)} disabled={index === 0} aria-label={`Move ${item.file.name} up`}>
            <ArrowUp aria-hidden="true" />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => onMove(index, 1)} disabled={index === items.length - 1} aria-label={`Move ${item.file.name} down`}>
            <ArrowDown aria-hidden="true" />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => onRemove(item.id)} aria-label={`Remove ${item.file.name}`}>
            <Trash2 aria-hidden="true" />
          </Button>
        </li>
      ))}
    </ol>
  );
}

function useFileQueue(accept: string, allowed: UploadPolicy, maxFiles: number, maxTotalBytes: number) {
  const [items, setItems] = React.useState<QueuedFile[]>([]);
  const [error, setError] = React.useState<string | null>(null);
  const [version, setVersion] = React.useState(0);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const pending = React.useRef<QueuedFile[]>([]);

  async function addFiles(list: FileList | null) {
    if (!list || list.length === 0) return;
    const incoming = Array.from(list);
    const current = pending.current;
    const problems: string[] = [];
    let total = current.reduce((sum, item) => sum + item.file.size, 0);
    const added: QueuedFile[] = [];
    for (const file of incoming) {
      if (current.length + added.length >= maxFiles) {
        problems.push(`Only ${maxFiles} files can be added at once. The extra files were skipped.`);
        break;
      }
      if (
        current.some(
          (item) => item.file.name === file.name && item.file.size === file.size && item.file.lastModified === file.lastModified,
        ) ||
        added.some(
          (item) => item.file.name === file.name && item.file.size === file.size && item.file.lastModified === file.lastModified,
        )
      ) {
        problems.push(`${file.name} is already in the list.`);
        continue;
      }
      const validation = await validateUploadInBrowser(file, allowed);
      if (!validation.ok) {
        problems.push(`${file.name}: ${validation.error}`);
        continue;
      }
      if (total + file.size > maxTotalBytes) {
        problems.push(`The total size is limited to ${formatBytes(maxTotalBytes)}. ${file.name} was not added.`);
        continue;
      }
      total += file.size;
      added.push({ id: makeId(file, current.length + added.length), file });
    }
    pending.current = [...current, ...added];
    setItems(pending.current);
    setVersion((value) => value + 1);
    setError(problems.length > 0 ? problems.join(" ") : null);
  }

  function move(index: number, direction: -1 | 1) {
    setItems((current) => {
      const target = index + direction;
      if (target < 0 || target >= current.length) return current;
      const copy = [...current];
      const [item] = copy.splice(index, 1);
      if (item) copy.splice(target, 0, item);
      pending.current = copy;
      return copy;
    });
    setVersion((current) => current + 1);
  }

  function remove(id: string) {
    setItems((current) => {
      const next = current.filter((item) => item.id !== id);
      pending.current = next;
      return next;
    });
    setVersion((current) => current + 1);
  }

  function clear() {
    pending.current = [];
    setItems([]);
    setError(null);
    setVersion((current) => current + 1);
    if (inputRef.current) inputRef.current.value = "";
  }

  const input = (
    <div className="flex flex-col gap-1.5">
      <label htmlFor="file-queue-input" className="text-sm font-medium">Add files</label>
      <input
        ref={inputRef}
        id="file-queue-input"
        type="file"
        accept={accept}
        multiple
        onChange={(event) => {
          void addFiles(event.target.files);
          event.target.value = "";
        }}
        className="block w-full cursor-pointer rounded-lg border border-input bg-card text-sm text-muted-foreground shadow-sm file:mr-3 file:cursor-pointer file:rounded-l-lg file:border-0 file:bg-muted file:px-4 file:py-2 file:text-sm file:font-medium file:text-foreground hover:file:bg-muted/70"
      />
      <p className="text-xs text-muted-foreground">Up to 25 MB per file. Files are processed on this device and never uploaded.</p>
    </div>
  );

  const files = items.map((item) => item.file);
  return { items, error, setError, move, remove, clear, input, version, files };
}

export function PdfMergerTool() {
  const queue = useFileQueue("application/pdf,.pdf", PDF_UPLOAD_POLICY, 50, MAX_TOTAL_FILE_BYTES);
  const [busy, setBusy] = React.useState(false);
  const [done, setDone] = React.useState<{ text: string; version: number } | null>(null);
  const [actionError, setActionError] = React.useState<string | null>(null);

  async function merge() {
    if (queue.files.length < 2) {
      setActionError("Add at least two PDF files to merge.");
      return;
    }
    setBusy(true);
    setActionError(null);
    setDone(null);
    const version = queue.version;
    const files = queue.files.slice();
    try {
      const bytes = await mergePdfs(files);
      downloadBytes(bytes, "everyday-merged.pdf");
      setDone({ text: `Merged ${files.length} PDF files into everyday-merged.pdf (${formatBytes(bytes.byteLength)}).`, version });
    } catch (error) {
      setActionError((error as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      {queue.input}
      <ErrorAlert message={queue.error} />
      {queue.items.length === 0 ? (
        <EmptyState icon={Files} title="No PDF files yet" description="Add two or more PDF files. You can reorder them before merging." />
      ) : (
        <>
          <FileQueue items={queue.items} onMove={queue.move} onRemove={queue.remove} />
          <div className="flex flex-wrap gap-2">
            <Button onClick={merge} disabled={busy || queue.items.length < 2}>
              {busy ? <Spinner /> : <Files aria-hidden="true" />}
              {busy ? "Merging…" : `Merge ${queue.items.length || ""} PDFs`}
            </Button>
            <Button variant="outline" onClick={queue.clear} disabled={busy}>Clear all</Button>
          </div>
        </>
      )}
      {queue.items.length === 1 ? <p className="text-xs text-muted-foreground">Add at least one more PDF to merge.</p> : null}
      <ErrorAlert message={actionError} />
      {done && done.version === queue.version ? <div className="rounded-lg border border-success/30 bg-success/10 p-3 text-sm" role="status">{done.text}</div> : null}
    </div>
  );
}

export function ImageToPdfTool() {
  const queue = useFileQueue("image/png,image/jpeg,.png,.jpg,.jpeg", IMAGE_UPLOAD_POLICY, 50, MAX_TOTAL_FILE_BYTES);
  const [pageSize, setPageSize] = React.useState<"a4" | "fit">("a4");
  const [busy, setBusy] = React.useState(false);
  const [done, setDone] = React.useState<{ text: string; version: number } | null>(null);
  const [actionError, setActionError] = React.useState<string | null>(null);

  async function create() {
    if (queue.files.length === 0) {
      setActionError("Add at least one image first.");
      return;
    }
    setBusy(true);
    setActionError(null);
    setDone(null);
    const version = queue.version;
    const files = queue.files.slice();
    try {
      const bytes = await imagesToPdf(files, pageSize);
      downloadBytes(bytes, "everyday-images.pdf");
      setDone({ text: `Created everyday-images.pdf from ${files.length} ${files.length === 1 ? "image" : "images"} (${formatBytes(bytes.byteLength)}).`, version });
    } catch (error) {
      setActionError((error as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      {queue.input}
      <ErrorAlert message={queue.error} />
      {queue.items.length === 0 ? (
        <EmptyState icon={FileImage} title="No images yet" description="Add PNG or JPG images. Each image becomes one PDF page." />
      ) : (
        <>
          <FileQueue items={queue.items} onMove={queue.move} onRemove={queue.remove} />
          <div className="flex flex-wrap items-end gap-3">
            <Field label="Page size" htmlFor="img-pdf-size" className="w-56">
              <Select id="img-pdf-size" value={pageSize} onChange={(event) => { setPageSize(event.target.value as "a4" | "fit"); setDone(null); }}>
                <option value="a4">A4 pages (fit inside margins)</option>
                <option value="fit">Fit page to each image</option>
              </Select>
            </Field>
            <Button onClick={create} disabled={busy || queue.items.length === 0}>
              {busy ? <Spinner /> : <Download aria-hidden="true" />}
              {busy ? "Creating PDF…" : "Create PDF"}
            </Button>
            <Button variant="outline" onClick={queue.clear} disabled={busy}>Clear all</Button>
          </div>
        </>
      )}
      <ErrorAlert message={actionError} />
      {done && done.version === queue.version ? <div className="rounded-lg border border-success/30 bg-success/10 p-3 text-sm" role="status">{done.text}</div> : null}
    </div>
  );
}

export const FILE_TOOLS = {
  "pdf-merger": PdfMergerTool,
  "image-to-pdf": ImageToPdfTool,
} as const;
