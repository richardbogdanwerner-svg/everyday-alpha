"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Menu, Search, X } from "lucide-react";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";
import { Button, ButtonLink } from "@/components/ui/button";
import { Kbd } from "@/components/ui/primitives";
import { ThemeToggle } from "@/components/theme-toggle";
import { Logo } from "./logo";

export interface HeaderUser {
  email: string;
  name: string | null;
}

export function HeaderClient({ user }: { user: HeaderUser | null }) {
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    // Close the mobile menu after navigation.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOpen(false);
  }, [pathname]);

  function openSearch() {
    window.dispatchEvent(new Event("everyday:open-search"));
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/60 backdrop-blur-2xl">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-primary/70 to-transparent"
      />
      <div className="site-container flex h-16 items-center gap-3">
        <Logo />
        <nav aria-label="Main" className="ml-4 hidden items-center gap-1 md:flex">
          {siteConfig.nav.map((item) => {
            const active = pathname === item.href || (item.href.length > 1 && pathname.startsWith(item.href + "/"));
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-accent text-accent-foreground after:absolute after:inset-x-3.5 after:-bottom-[0.4rem] after:h-0.5 after:rounded-full after:bg-gradient-to-r after:from-violet-500 after:to-fuchsia-500"
                    : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={openSearch}
            className="hidden h-9 w-56 items-center gap-2 rounded-lg border border-border/80 bg-card/60 px-3 text-sm text-muted-foreground shadow-sm backdrop-blur transition-colors hover:border-primary/50 hover:text-foreground lg:flex xl:w-64"
            aria-label="Search tools and pages"
          >
            <Search aria-hidden="true" className="size-4" />
            <span className="flex-1 text-left">Search tools…</span>
            <Kbd>⌘K</Kbd>
          </button>
          <Button variant="ghost" size="icon" onClick={openSearch} aria-label="Search" className="lg:hidden">
            <Search aria-hidden="true" />
          </Button>
          <ThemeToggle />
          {user ? (
            <ButtonLink href="/dashboard" size="sm" className="hidden sm:inline-flex">
              <LayoutDashboard aria-hidden="true" />
              Dashboard
            </ButtonLink>
          ) : (
            <>
              <ButtonLink href="/login" variant="ghost" size="sm" className="hidden sm:inline-flex">
                Sign in
              </ButtonLink>
              <ButtonLink href="/signup" size="sm" className="hidden sm:inline-flex">
                Get started
              </ButtonLink>
            </>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </Button>
        </div>
      </div>

      {open ? (
        <nav id="mobile-nav" aria-label="Mobile" className="border-t border-border bg-background md:hidden">
          <div className="site-container flex flex-col gap-1 py-3">
            {siteConfig.nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-2 flex gap-2 border-t border-border pt-3">
              {user ? (
                <ButtonLink href="/dashboard" size="sm" className="flex-1">
                  Dashboard
                </ButtonLink>
              ) : (
                <>
                  <ButtonLink href="/login" variant="outline" size="sm" className="flex-1">
                    Sign in
                  </ButtonLink>
                  <ButtonLink href="/signup" size="sm" className="flex-1">
                    Get started
                  </ButtonLink>
                </>
              )}
            </div>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
