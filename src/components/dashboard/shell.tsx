"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CreditCard, Gauge, LayoutGrid, LogOut, NotebookPen, Settings, Shield, Sparkles } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { signOutAction } from "@/features/authentication/actions";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>;
  adminOnly?: boolean;
}

const NAV: NavItem[] = [
  { href: "/dashboard", label: "Overview", icon: Gauge },
  { href: "/dashboard/assistant", label: "AI assistant", icon: Sparkles },
  { href: "/dashboard/notes", label: "Notes", icon: NotebookPen },
  { href: "/dashboard/billing", label: "Billing", icon: CreditCard },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
  { href: "/admin", label: "Admin", icon: Shield, adminOnly: true },
];

export function DashboardShell({
  children,
  configured,
  isAdmin,
  user,
  plan,
}: {
  children: React.ReactNode;
  configured: boolean;
  isAdmin: boolean;
  user: { email: string | null; name: string | null };
  plan: { id: string; name: string; credits: number; aiCreditsPerMonth: number };
}) {
  const pathname = usePathname();
  const items = NAV.filter((item) => !item.adminOnly || isAdmin);

  return (
    <div className="min-h-dvh bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Logo />
            <Badge variant="outline">{plan.name} plan</Badge>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/tools" className="hidden items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground sm:flex">
              <LayoutGrid aria-hidden="true" className="size-4" /> Tools
            </Link>
            <ThemeToggle />
            {configured ? (
              <form action={signOutAction}>
                <Button type="submit" variant="ghost" size="sm" aria-label="Sign out">
                  <LogOut aria-hidden="true" />
                  <span className="hidden sm:inline">Sign out</span>
                </Button>
              </form>
            ) : null}
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row">
        <aside className="lg:w-56 lg:shrink-0">
          <nav aria-label="Dashboard" className="flex gap-1 overflow-x-auto lg:flex-col">
            {items.map((item) => {
              const active = item.href === "/dashboard" ? pathname === item.href : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors",
                    active ? "bg-muted font-medium text-foreground" : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                  )}
                >
                  <item.icon aria-hidden="true" className="size-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-4 hidden rounded-xl border border-border bg-card p-4 lg:block">
            <p className="text-xs font-medium text-muted-foreground">AI credits</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">
              {plan.credits}
              <span className="text-sm font-normal text-muted-foreground">
                {plan.aiCreditsPerMonth >= 0 ? ` / ${plan.aiCreditsPerMonth}` : ""}
              </span>
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {user.email ?? "Local workspace"}
            </p>
            <Link href="/dashboard/billing" className="mt-3 block text-xs text-primary hover:underline">
              Manage plan and credits
            </Link>
          </div>
        </aside>

        <main id="main" className="min-w-0 flex-1">
          {children}
        </main>
      </div>
    </div>
  );
}
