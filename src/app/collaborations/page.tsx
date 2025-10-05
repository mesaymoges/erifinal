"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Skeleton } from "@/components/ui/skeleton";
import { HelpCircle } from "lucide-react";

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

export default function ArticlesLeaderboardPage() {
  const [rows, setRows] = useState<ArticleRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [win, setWin] = useState<WindowOpt>("all");

  const query = useMemo(() => {
    const params = new URLSearchParams({ limit: "100", window: win });
    return `/api/collab/pairs?${params.toString()}`;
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
    <div className="p-6">
      <div className="w-full rounded-2xl border border-slate-200 bg-slate-50 shadow-sm p-6 sm:p-8 dark:bg-slate-900 dark:border-slate-800">
        {/* Gradient bar */}
        <div className="h-[3px] w-full rounded-t-2xl mb-5 bg-[linear-gradient(90deg,#4285F4,#34A853,#FBBC05,#EA4335)]" />

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-200 flex items-center gap-2">
              🏅 100 Most Cited Articles by Ethiopian-Affiliated Authors
            </h1>

            <TooltipProvider delayDuration={150}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button aria-label="Methodology" className="ml-1 text-muted-foreground hover:text-foreground">
                    <HelpCircle className="h-5 w-5" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="top" className="max-w-sm text-xs leading-snug">
                  Articles are ranked by <strong>total citation count</strong> and must have at least one author
                  affiliated with an Ethiopian institution. Choose a time window below to filter results.
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>

          {/* Window Toggle */}
          <div className="mt-3 sm:mt-0 flex items-center gap-2">
            <span className="text-xs text-muted-foreground">Window</span>
            <TooltipProvider delayDuration={150}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button aria-label="Window info" className="text-muted-foreground hover:text-foreground">
                    <HelpCircle className="h-3.5 w-3.5" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="top" className="max-w-xs text-xs leading-snug">
                  <p><strong>All-time</strong>: All years combined.</p>
                  <p><strong>12m</strong>: Rolling last 12 months by publication date.</p>
                  <p><strong>30d</strong>: Rolling last 30 days by publication date.</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <ToggleGroup type="single" value={win} onValueChange={(v) => v && setWin(v as WindowOpt)}>
              {["all", "12m", "30d"].map((w) => (
                <ToggleGroupItem
                  key={w}
                  value={w as WindowOpt}
                  className="px-3 rounded-md text-xs data-[state=on]:bg-[var(--eri-deep-blue)] data-[state=on]:text-white data-[state=off]:bg-gray-100 data-[state=off]:text-gray-600 dark:data-[state=off]:bg-slate-800 dark:data-[state=off]:text-slate-300"
                >
                  {w === "all" ? "All-time" : w}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>
        </div>

        {/* Content */}
        {error && <div className="mb-3 text-sm text-destructive">{error}</div>}

        {loading ? (
          <div className="space-y-2">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 rounded-lg bg-white/50 p-3 dark:bg-white/5">
                <Skeleton className="h-4 w-8" />
                <Skeleton className="h-4 w-96" />
                <Skeleton className="h-4 w-24 ml-auto" />
              </div>
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-border max-h-[70vh] overflow-y-auto">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-white/80 dark:bg-slate-900/90 backdrop-blur-sm">
                <tr className="border-b">
                  <th className="px-3 py-2 text-left w-12">#</th>
                  <th className="px-3 py-2 text-left">Title</th>
                  <th className="px-3 py-2 text-left">First Author</th>
                  <th className="px-3 py-2 text-left">Institution</th>
                  <th className="px-3 py-2 text-right">Citations</th>
                  <th className="px-3 py-2 text-right">Year</th>
                </tr>
              </thead>
              <tbody>
                {(rows || []).map((article, idx) => (
                  <tr key={article.work_id} className="border-b hover:bg-accent/40">
                    <td className="px-3 py-2 tabular-nums text-muted-foreground">#{idx + 1}</td>
                    <td className="px-3 py-2 text-left">
                      <Link
                        href={`https://openalex.org/${article.work_id}`}
                        target="_blank"
                        className="text-[var(--eri-deep-blue)] hover:text-[var(--eri-emerald)] hover:underline"
                      >
                        {article.title}
                      </Link>
                    </td>
                    <td className="px-3 py-2">{article.first_author_name}</td>
                    <td className="px-3 py-2">{article.institution_name}</td>
                    <td className="px-3 py-2 text-right tabular-nums">
                      {numberFmt.format(article.cited_by_count)}
                    </td>
                    <td className="px-3 py-2 text-right">{article.pub_year}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="mt-3 text-xs text-muted-foreground">
          Showing <strong>Top 100</strong> articles — ranked by total citations ({win === "all" ? "All-time" : win} window).
        </div>
      </div>
    </div>
  );
}
