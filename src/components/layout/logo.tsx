import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ href = "/", className, compact = false }: { href?: string; className?: string; compact?: boolean }) {
  return (
    <Link
      href={href}
      aria-label="EVERYDAY home"
      className={cn("inline-flex items-center gap-2 rounded-md font-semibold tracking-tight text-foreground", className)}
    >
      <span
        aria-hidden="true"
        className="flex size-7 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 text-sm font-bold text-white shadow-sm"
      >
        E
      </span>
      {compact ? null : <span className="text-[15px]">EVERYDAY</span>}
    </Link>
  );
}
