import Link from "next/link";
import { Compass } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main id="main" className="flex min-h-dvh flex-col items-center justify-center px-6 py-24 text-center">
      <span className="flex size-12 items-center justify-center rounded-xl bg-accent text-accent-foreground">
        <Compass aria-hidden="true" className="size-6" />
      </span>
      <p className="mt-4 text-sm font-medium text-primary">404</p>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight">We could not find that page</h1>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
        The link may be broken or the page may have moved. Try the tool directory or go back to the home page.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <ButtonLink href="/tools">Browse tools</ButtonLink>
        <ButtonLink href="/" variant="outline">Home</ButtonLink>
      </div>
      <p className="mt-6 text-xs text-muted-foreground">
        Looking for something specific? <Link href="/contact" className="text-primary underline">Tell us</Link>.
      </p>
    </main>
  );
}
