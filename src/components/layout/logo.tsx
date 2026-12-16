import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ href = "/", className, compact = false }: { href?: string; className?: string; compact?: boolean }) {
  return (
    <Link
      href={href}
      aria-label="EVERYDAY home"
      className={cn("group inline-flex items-center gap-2 rounded-md font-semibold tracking-tight text-foreground", className)}
    >
      <span
        aria-hidden="true"
        className="relative flex size-8 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-cyan-400 text-sm font-extrabold text-white shadow-[0_8px_22px_-8px_rgba(139,92,246,0.95)] transition-transform duration-300 group-hover:rotate-6 group-hover:scale-105"
      >
        E
        <span className="absolute -right-0.5 -top-0.5 size-1.5 rounded-full bg-amber-300 shadow-[0_0_10px_3px_rgba(252,211,77,0.75)]" />
      </span>
      {compact ? null : (
        <span className="text-[15px] font-bold tracking-[0.08em]">
          EVERY<span className="text-gradient">DAY</span>
        </span>
      )}
    </Link>
  );
}
