"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { WifiOff } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { Logo } from "@/components/layout/logo";
import { cn } from "@/lib/utils";

export function AppHeader() {
  const pathname = usePathname();
  const links = [
    { href: "/", label: "Home" },
    { href: "/tools/", label: "Tools" },
  ];

  return (
    <header
      className="sticky top-0 z-40 border-b border-border/60 bg-background/70 backdrop-blur-2xl"
      style={{ paddingTop: "env(safe-area-inset-top)" }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-primary/70 to-transparent"
      />
      <div className="site-container flex h-14 items-center gap-2">
        <Logo />
        <nav aria-label="Main" className="ml-2 flex items-center gap-1">
          {links.map((item) => {
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith("/tools");
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
                  active ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <span className="hidden items-center gap-1 rounded-full border border-border/70 bg-card/60 px-2 py-1 text-[11px] font-medium text-muted-foreground sm:inline-flex">
            <WifiOff aria-hidden="true" className="size-3 text-success" />
            Offline ready
          </span>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
