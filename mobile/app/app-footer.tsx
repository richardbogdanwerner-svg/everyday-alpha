import { ShieldCheck } from "lucide-react";

export function AppFooter() {
  return (
    <footer
      className="mt-6 border-t border-border/60 bg-card/40 backdrop-blur"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="site-container flex flex-col items-center gap-2 py-6 text-center text-xs text-muted-foreground">
        <span className="font-semibold tracking-[0.08em] text-foreground">
          EVERY<span className="text-gradient">DAY</span>
        </span>
        <p className="flex items-center gap-1.5">
          <ShieldCheck aria-hidden="true" className="size-3.5 text-success" />
          Browser tools work offline. Files stay on your device.
        </p>
        <p>Alpha app · v0.1.0-alpha.3</p>
      </div>
    </footer>
  );
}
