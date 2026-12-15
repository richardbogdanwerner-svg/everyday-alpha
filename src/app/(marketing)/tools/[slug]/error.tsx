"use client";

import Link from "next/link";
import { useEffect } from "react";
import { CircleAlert, RotateCcw } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";

export default function ToolError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("Tool page error:", error.message);
  }, [error]);

  return (
    <div className="site-container flex flex-col items-center justify-center py-24 text-center">
      <span className="flex size-12 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
        <CircleAlert aria-hidden="true" className="size-6" />
      </span>
      <h1 className="mt-4 text-xl font-semibold tracking-tight">This tool ran into a problem</h1>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
        Something went wrong while showing this tool. Try again, or go back to the tool directory. Your browser data is not affected.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button onClick={reset}>
          <RotateCcw aria-hidden="true" />
          Try again
        </Button>
        <ButtonLink href="/tools" variant="outline">All tools</ButtonLink>
      </div>
      <p className="mt-4 text-xs text-muted-foreground">
        Need help? <Link href="/contact" className="text-primary underline">Contact support</Link>
      </p>
    </div>
  );
}
