import Link from "next/link";
import { Settings2 } from "lucide-react";

/**
 * Shown when an optional service is not configured. It never pretends the
 * feature works and names the exact environment variables that are missing.
 */
export function SetupNotice({
  title = "Setup needed",
  description,
  env,
}: {
  title?: string;
  description: string;
  env: string[];
}) {
  return (
    <div role="status" className="rounded-xl border border-border bg-muted/40 p-4">
      <p className="flex items-center gap-2 text-sm font-medium">
        <Settings2 aria-hidden="true" className="size-4 text-muted-foreground" />
        {title}
      </p>
      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{description}</p>
      <div className="mt-3">
        <p className="text-xs font-medium text-muted-foreground">Required environment variables</p>
        <ul className="mt-1.5 flex flex-wrap gap-1.5">
          {env.map((name) => (
            <li key={name} className="rounded border border-border bg-card px-1.5 py-0.5 font-mono text-[11px] text-foreground">
              {name}
            </li>
          ))}
        </ul>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        Read the <Link href="/docs#setup" className="text-primary underline">setup guide</Link>.
      </p>
    </div>
  );
}
