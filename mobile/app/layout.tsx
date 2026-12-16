import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import { Providers } from "./providers";
import { AppHeader } from "./app-header";
import { AppFooter } from "./app-footer";

export const metadata: Metadata = {
  title: {
    default: "EVERYDAY — Everything. Simplified.",
    template: "%s · EVERYDAY",
  },
  description:
    "EVERYDAY is the everyday tools app: more than 60 tools for documents, text, images, code, money and focus. Browser tools work offline and your files stay on your device.",
  applicationName: "EVERYDAY",
  appleWebApp: { capable: true, title: "EVERYDAY", statusBarStyle: "default" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbfaff" },
    { media: "(prefers-color-scheme: dark)", color: "#06050e" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body className="min-h-dvh bg-background font-sans text-foreground">
        <div className="ambient-bg" aria-hidden="true">
          <span className="aurora-blob aurora-blob-1" />
          <span className="aurora-blob aurora-blob-2" />
          <span className="aurora-blob aurora-blob-3" />
        </div>
        <Providers>
          <div className="flex min-h-dvh flex-col">
            <AppHeader />
            <main id="main" className="flex-1">
              {children}
            </main>
            <AppFooter />
          </div>
        </Providers>
      </body>
    </html>
  );
}
