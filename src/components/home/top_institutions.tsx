"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronRight, Info } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

type InstitutionRow = {
  institution_id: number;
  institution_name: string;
  pubs_raw: number;
  cites_raw: number;
  intl_collab_pubs: number;
  local_collab_pubs: number;
  avg_authors: number;
};

const numberFmt = new Intl.NumberFormat();

type WindowOpt = "all" | "30d" | "7d";
type SortOpt = "pubs" | "cites" | "intl" | "local" | "authors";

export default function TopInstitutions({ refreshKey }: { refreshKey?: number }) {
  const [rows, setRows] = useState<InstitutionRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const [win, setWin] = useState<WindowOpt>("all");
  const [sort, setSort] = useState<SortOpt>("pubs");

  const query = useMemo(() => {
    const params = new URLSearchParams({
      limit: "10",
      window: win,
      sort,
      _t: String(Date.now()),
    });
    return `/api/universities/weekly?${params.toString()}`;
  }, [win, sort, refreshKey]);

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
  }, [query, refreshKey]);

  return (
    <Card className="rounded-2xl border-2 border-slate-200 bg-white shadow-lg hover:shadow-2xl transition-all duration-300 dark:bg-slate-900 dark:border-slate-700">
      {/* Top gradient bar */}
      <div className="h-[3px] w-full rounded-t-2xl bg-[linear-gradient(90deg,#0F9D58,#F4B400,#DB4437)]" />

      <CardHeader className="pb-3 bg-gradient-to-b from-blue-50/50 to-transparent dark:from-blue-950/20">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {/* Title + tooltip */}
          <div className="flex items-center gap-2">
            <CardTitle className="text-xl font-semibold">Top Institutions</CardTitle>
            <TooltipProvider delayDuration={150}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button aria-label="Methodology" className="text-muted-foreground hover:text-foreground">
                    <Info className="h-4 w-4" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="top" className="max-w-xs text-xs leading-snug">
                  Rankings of Ethiopian institutions based on publications, citations,
                  international and local collaborations, and average authors per paper.
                  Data refreshed weekly.
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>

          {/* Window + Sort toggles */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Window */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Window</span>

              {/* Window info tooltip */}
              <TooltipProvider delayDuration={150}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button aria-label="Window info" className="text-muted-foreground hover:text-foreground">
                      <Info className="h-3.5 w-3.5" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="max-w-xs text-xs leading-snug">
                    <p><strong>All-time</strong>: Cumulative totals across all years.</p>
                    <p><strong>30d</strong>: Rolling last 30 days by publication date.</p>
                    <p><strong>7d</strong>: Rolling last 7 days by publication date.</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <ToggleGroup type="single" value={win} onValueChange={(v) => v && setWin(v as WindowOpt)}>
                {[
                  { key: "all", label: "All-time" },
                  { key: "30d", label: "30d" },
                  { key: "7d", label: "7d" },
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

            {/* Sort + Info tooltip for metrics */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Sort</span>
              <TooltipProvider delayDuration={150}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button aria-label="Sort metrics info" className="text-muted-foreground hover:text-foreground">
                      <Info className="h-3.5 w-3.5" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="max-w-xs text-xs leading-snug space-y-1.5">
                    <p><strong>Pubs</strong>: Count of distinct ET-affiliated works.</p>
                    <p><strong>Cites</strong>: Sum of citations across those works.</p>
                    <p><strong>Intl</strong>: ET works involving ≥1 non-ET institution.</p>
                    <p><strong>Local</strong>: ET works involving ≥2 Ethiopian institutions, no non-ET.</p>
                    <p><strong>Authors</strong>: Average number of authors per work.</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <ToggleGroup type="single" value={sort} onValueChange={(v) => v && setSort(v as SortOpt)}>
                {(["pubs", "cites", "intl", "local", "authors"] as SortOpt[]).map((opt) => (
                  <ToggleGroupItem
                    key={opt}
                    value={opt}
                    className="px-3 data-[state=on]:bg-blue-600 data-[state=on]:text-white data-[state=off]:bg-gray-100 data-[state=off]:text-gray-600"
                  >
                    {opt === "pubs"
                      ? "Pubs"
                      : opt === "cites"
                      ? "Cites"
                      : opt === "intl"
                      ? "Intl"
                      : opt === "local"
                      ? "Local"
                      : "Authors"}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </div>
          </div>
        </div>
      </CardHeader>

      {/* Content */}
      <CardContent className="pt-0">
        {error && <div className="mb-3 text-sm text-destructive">{error}</div>}

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex items-center justify-between rounded-lg bg-white/50 p-3 dark:bg-white/5">
                <Skeleton className="h-4 w-8" />
                <div className="flex-1 px-3">
                  <Skeleton className="h-4 w-48" />
                </div>
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-4 w-4" />
              </div>
            ))}
          </div>
        ) : (
          <ul className="divide-y divide-border rounded-xl overflow-hidden shadow-inner bg-gradient-to-b from-slate-50 to-white dark:from-slate-900 dark:to-slate-800">
            {(rows || []).map((inst, idx) => {
              const rank = idx + 1;
              const metricVal =
                sort === "pubs"
                  ? inst.pubs_raw
                  : sort === "cites"
                  ? inst.cites_raw
                  : sort === "intl"
                  ? inst.intl_collab_pubs
                  : sort === "local"
                  ? inst.local_collab_pubs
                  : inst.avg_authors?.toFixed(1);

              return (
                <li key={inst.institution_id} className="group bg-white/90 backdrop-blur-sm dark:bg-slate-800/90 border-l-4 border-transparent hover:border-blue-500 transition-all">
                  <div className="flex items-center gap-3 px-4 py-4 hover:bg-blue-50/50 dark:hover:bg-blue-950/30">
                    <div className="w-8 shrink-0 text-sm font-bold text-blue-600 dark:text-blue-400 tabular-nums">#{rank}</div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-semibold text-slate-900 dark:text-slate-100">{inst.institution_name}</div>
                    </div>
                    <div className="text-sm font-semibold tabular-nums text-right w-20 text-blue-600 dark:text-blue-400">
                      {numberFmt.format(Number(metricVal))}
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition" />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>

      <CardFooter className="pt-3 bg-gradient-to-t from-slate-50/50 to-transparent dark:from-slate-900/50">
        <Link href="/institutions" className="text-sm font-medium text-blue-700 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-300 underline underline-offset-4">
          View full institution rankings
        </Link>
      </CardFooter>
    </Card>
  );
}