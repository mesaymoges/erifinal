"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronRight, Info } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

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
    <Card className="rounded-2xl border border-slate-200 bg-slate-50 shadow-sm dark:bg-slate-900 dark:border-slate-800">
      <div className="h-[3px] w-full rounded-t-2xl bg-[linear-gradient(90deg,#4285F4,#34A853,#FBBC05,#EA4335)]" />

      <CardHeader className="pb-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <CardTitle className="text-xl font-semibold">Top Articles</CardTitle>
            <TooltipProvider delayDuration={150}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button aria-label="Methodology" className="text-muted-foreground hover:text-foreground">
                    <Info className="h-4 w-4" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="top" className="max-w-xs text-xs leading-snug">
                  Articles with Ethiopian-affiliated authors ranked by total citation count.
                  Time windows: All-time, last 12 months, last 30 days. Data refreshed weekly.
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>

          <div className="flex items-center gap-2">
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
                  className="px-3 data-[state=on]:bg-blue-600 data-[state=on]:text-white data-[state=off]:bg-gray-100 data-[state=off]:text-gray-600"
                >
                  {opt.label}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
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
                <li key={article.work_id} className="group bg-white/70 backdrop-blur-sm dark:bg-white/5">
                  <Link
                    href={`https://openalex.org/${article.work_id}`}
                    target="_blank"
                    className="flex items-center gap-3 px-3 py-3 hover:bg-accent/50"
                  >
                    <div className="w-8 shrink-0 text-sm font-semibold text-muted-foreground tabular-nums">#{rank}</div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-medium">{article.title}</div>
                      <div className="truncate text-xs text-muted-foreground">
                        {article.first_author_name} — {article.institution_name}
                      </div>
                    </div>
                    <div className="text-sm font-medium tabular-nums">
                      {numberFmt.format(article.cited_by_count)}
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>

      <CardFooter className="pt-3">
        <Link href="/authors" className="text-sm underline underline-offset-4">
          View full leaderboard (Top 500)
        </Link>
      </CardFooter>
    </Card>
  );
}
