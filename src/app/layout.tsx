import type { Metadata } from "next";
import "./globals.css";
import VisualEditsMessenger from "../visual-edits/VisualEditsMessenger";
import ErrorReporter from "@/components/ErrorReporter";
import Script from "next/script";
import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { BrandLogoMono } from "@/components/BrandLogoMono";
import RevealOnScroll from "@/components/RevealOnScroll";
import { Toaster } from "sonner";

export const metadata: Metadata = {
  title: "Ethiopian Research Index (ERI)",
  description: "Weekly updates, rankings, and stories from Ethiopian research.",
  icons: [{ rel: "icon", url: "/favicon.svg" }],
  openGraph: {
    title: "Ethiopian Research Index (ERI)",
    description: "Weekly updates, rankings, and stories from Ethiopian research.",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Ethiopian Research Index (ERI)" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ethiopian Research Index (ERI)",
    description: "Weekly updates, rankings, and stories from Ethiopian research.",
    images: ["/opengraph-image"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">
        {/* Global helpers */}
        <ErrorReporter />
        <RevealOnScroll />
        <Toaster position="top-center" />

        {/* External route messenger (kept) */}
        <Script
          src="https://slelguoygbfzlpylpxfs.supabase.co/storage/v1/object/public/scripts//route-messenger.js"
          strategy="afterInteractive"
          data-target-origin="*"
          data-message-type="ROUTE_CHANGE"
          data-include-search-params="true"
          data-only-in-iframe="true"
          data-debug="true"
          data-custom-data='{"appName": "YourApp", "version": "1.0.0", "greeting": "hi"}'
        />

        {/* Header */}
        <header className="sticky top-0 z-50 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/95 dark:bg-slate-950/95 backdrop-blur-xl shadow-sm">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
            <Link href="/" className="flex items-center gap-2 font-semibold text-[var(--brand-primary)] hover:opacity-90 transition-opacity">
              <BrandLogo className="h-10 w-10 sm:h-12 sm:w-12" />
              <div className="leading-tight">
                <span className="whitespace-nowrap text-[var(--brand-primary)] text-lg sm:text-2xl font-semibold">
                  ERI — Ethiopian Research Index
                </span>
                <div className="text-[10px] sm:text-xs text-[var(--eri-sun)]">by Dasesa Research Services</div>
              </div>
            </Link>
            <nav className="hidden items-center gap-6 text-sm font-medium md:flex">
              <Link href="/rankings/authors" className="hover:text-[var(--eri-emerald)] transition-colors">Authors</Link>
              <Link href="/rankings/articles" className="hover:text-[var(--eri-emerald)] transition-colors">Articles</Link>
              <Link href="/journals" className="hover:text-[var(--eri-emerald)] transition-colors">Journals</Link>
              <Link href="/institutions" className="hover:text-[var(--eri-emerald)] transition-colors">Universities</Link>
              <Link href="/countries" className="hover:text-[var(--eri-emerald)] transition-colors">Countries</Link>
              <Link href="/insights" className="hover:text-[var(--eri-emerald)] transition-colors">Insights</Link>
            </nav>
          </div>
        </header>

        {/* Main */}
        <main className="min-h-[70vh]">{children}</main>

        {/* Footer */}
        <footer className="mt-12 border-t border-[var(--border)] bg-[var(--bg)]">
          <div className="mx-auto max-w-6xl px-6 py-8 text-sm text-muted-foreground">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="flex flex-wrap gap-x-6 gap-y-2">
                <Link className="hover:text-foreground" href="/methodology">Methodology</Link>
                <Link className="hover:text-foreground" href="/data-licenses">Data & Licenses</Link>
                <Link className="hover:text-foreground" href="/api-info">API</Link>
                <Link className="hover:text-foreground" href="/contact">Contact</Link>
                <Link className="hover:text-foreground" href="/privacy">Privacy</Link>
                <Link className="hover:text-foreground" href="/terms">Terms</Link>
              </div>
              <div className="text-xs">
                Metadata © OpenAlex (CC0). DOIs link to publisher records. Abstracts shown per source terms.
              </div>
            </div>
            <div className="mt-4 text-xs flex items-center gap-2">
              <BrandLogoMono className="h-4 w-4" /> © Ethiopian Research Index (ERI) — by Dasesa Research Services
            </div>
          </div>
        </footer>

        <VisualEditsMessenger />
      </body>
    </html>
  );
}