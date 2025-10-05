"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { HelpCircle, ChevronRight } from "lucide-react";

type ArticleRow = {
  work_id: string;
  title: string;
  first_author_name: string;
  institution_name: string;
  cited_by_count: number;
  pub_year: number;
};

const numberFmt = new Intl.NumberFormat();
type WindowOpt = "all" | "12m" | "30d";

export default function TopArticlesCard() {
  const [rows, setRows] = useState<ArticleRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [win, setWin] = useState<WindowOpt>("all");

  const query = useMemo(() => {
    const params = new URLSearchParams({ limit: "10", window: win });
    return `/api/articles/rankings?${params.toString()}`;
  }, [win]);

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(query, { cache: "no-store" });
        const json = await res.json();
        if (!res.ok) throw new Error(json?.error || "Failed to load");
        if (alive) setRows(Array.isArray(json) ? json : []);
      } catch (e: any) {
        if (alive) {
          setRows([]);
          setError(e?.message || "Failed to load");
        }
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [query]);

  return (
    <div className="w-full rounded-2xl border border-slate-200 bg-slate-50 shadow-sm p-6 sm:p-8 dark:bg-slate-900 dark:border-slate-800">
      {/* Accent gradient bar */}
      <div className="h-[3px] w-full rounded-t-2xl mb-5 bg-[linear-gradient(90deg,#4285F4,#34A853,#FBBC05,#EA4335)]" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4">
        <div className="flex items-center gap-2">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-200">
            Top Cited Articles
          </h2>
          <TooltipProvider delayDuration={150}>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  aria-label="More info"
                  className="ml-1 text-muted-foreground hover:text-foreground"
                >
                  <HelpCircle className="h-5 w-5" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="top" className="max-w-xs text-xs leading-snug">
                Ethiopian-affiliated works ranked by total citations. Switch between
                All-time, last 12 months, and last 30 days.
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>

        {/* Toggle */}
        <div className="mt-3 sm:mt-0 flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Window</span>
          <ToggleGroup type="single" value={win} onValueChange={(v) => v && setWin(v as WindowOpt)}>
            {[
              { key: "all", label: "All-time" },
              { key: "12m", label: "12m" },
              { key: "30d", label: "30d" },
            ].map((opt) => (
              <ToggleGroupItem
                key={opt.key}
                value={opt.key as WindowOpt}
                className="px-3 data-[state=on]:bg-[var(--eri-deep-blue)] data-[state=on]:text-white data-[state=off]:bg-gray-100 data-[state=off]:text-gray-600 dark:data-[state=off]:bg-slate-800 dark:data-[state=off]:text-slate-300 rounded-md text-xs"
              >
                {opt.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
      </div>

      {/* Content */}
      {error && <div className="mb-3 text-sm text-destructive">{error}</div>}

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex items-center justify-between rounded-lg bg-white/50 p-3 dark:bg-white/5">
              <Skeleton className="h-4 w-8" />
              <div className="flex-1 px-3">
                <Skeleton className="h-4 w-64" />
                <Skeleton className="mt-1 h-3 w-32" />
              </div>
              <Skeleton className="h-4 w-10" />
            </div>
          ))}
        </div>
      ) : (
        <ul className="divide-y divide-border rounded-xl overflow-hidden">
          {(rows || []).map((article, idx) => {
            const rank = idx + 1;
            return (
              <li
                key={article.work_id}
                className="group bg-white/70 backdrop-blur-sm dark:bg-white/5 transition-colors hover:bg-accent/30"
              >
                <Link
                  href={`https://openalex.org/${article.work_id}`}
                  target="_blank"
                  className="flex items-center gap-3 px-3 py-3"
                >
                  <div className="w-8 shrink-0 text-sm font-semibold text-muted-foreground tabular-nums">
                    #{rank}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium">{article.title}</div>
                    <div className="truncate text-xs text-muted-foreground">
                      {article.first_author_name} — {article.institution_name}
                    </div>
                  </div>
                  <div className="text-sm font-semibold tabular-nums text-[var(--eri-deep-blue)]">
                    {numberFmt.format(article.cited_by_count)}
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      <div className="mt-3 text-right">
        <Link
          href="/authors"
          className="text-sm underline underline-offset-4 text-[var(--eri-deep-blue)] hover:text-[var(--eri-emerald)]"
        >
          View full leaderboard →
        </Link>
      </div>
    </div>
  );
}
