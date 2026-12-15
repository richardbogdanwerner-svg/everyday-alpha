import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Offline",
  description: "EVERYDAY needs a connection for this page.",
  robots: { index: false, follow: false },
};

export default function OfflinePage() {
  return (
    <div className="site-container flex min-h-[60vh] max-w-xl flex-col justify-center py-12 text-center">
      <h1 className="text-2xl font-semibold tracking-tight">You are offline</h1>
      <p className="mt-3 text-sm text-muted-foreground">
        This page needs a connection. Pages you opened before still work. Check your Wi-Fi or mobile data, then try
        again.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <Link
          href="/"
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          Try the home page
        </Link>
      </div>
    </div>
  );
}
