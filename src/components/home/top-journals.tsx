"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Skeleton } from "@/components/ui/skeleton";
import { Info, ChevronRight } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

type JournalRow = {
  journal_name: string;
  total_pubs: number;
  publication_year?: number;
  pub_month?: string;
};

type WindowOpt = "all" | "yearly" | "monthly";

export default function TopJournalsCard({ refreshKey }: { refreshKey?: number }) {
  const [rows, setRows] = useState<JournalRow[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [win, setWin] = useState<WindowOpt>("all");

  const query = useMemo(() => {
    const params = new URLSearchParams({ limit: "10", window: win, _t: String(Date.now()) });
    return `/api/journals/top?${params.toString()}`;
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
  }, [query, refreshKey]);

  return (
    <Card className="rounded-2xl border-2 border-slate-200 bg-white shadow-lg hover:shadow-2xl transition-all duration-300 dark:bg-slate-900 dark:border-slate-700">
      <div className="h-[3px] w-full rounded-t-2xl bg-[linear-gradient(90deg,#0F9D58,#F4B400,#DB4437)]" />

      <CardHeader className="pb-3 bg-gradient-to-b from-amber-50/50 to-transparent dark:from-amber-950/20">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <CardTitle className="text-xl font-semibold">Top Journals</CardTitle>
            <TooltipProvider delayDuration={150}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button aria-label="Methodology" className="text-muted-foreground hover:text-foreground">
                    <Info className="h-4 w-4" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="top" className="max-w-xs text-xs leading-snug">
                  Journals ranked by total number of Ethiopian-affiliated publications.
                  Toggle between All-time, Yearly, and Monthly views.
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>

          <ToggleGroup type="single" value={win} onValueChange={(v) => v && setWin(v as WindowOpt)}>
            <ToggleGroupItem value="all" className="px-3">All-time</ToggleGroupItem>
            <ToggleGroupItem value="yearly" className="px-3">Yearly</ToggleGroupItem>
            <ToggleGroupItem value="monthly" className="px-3">Monthly</ToggleGroupItem>
          </ToggleGroup>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        {error && <div className="mb-3 text-sm text-destructive">{error}</div>}

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex items-center justify-between rounded-lg bg-white/50 p-3 dark:bg-white/5">
                <Skeleton className="h-4 w-8" />
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-4 w-12" />
              </div>
            ))}
          </div>
        ) : (
          <ul className="divide-y divide-border rounded-xl overflow-hidden shadow-inner bg-gradient-to-b from-slate-50 to-white dark:from-slate-900 dark:to-slate-800">
            {rows.map((j, idx) => (
              <li key={idx} className="group bg-white/90 backdrop-blur-sm dark:bg-slate-800/90 border-l-4 border-transparent hover:border-amber-500 transition-all">
                <div className="flex items-center justify-between px-4 py-4 hover:bg-amber-50/50 dark:hover:bg-amber-950/30">
                  <div className="flex items-center gap-3">
                    <div className="w-8 shrink-0 text-sm font-bold text-amber-600 dark:text-amber-400 tabular-nums">
                      #{idx + 1}
                    </div>
                    <div className="truncate font-semibold text-slate-900 dark:text-slate-100">{j.journal_name || "—"}</div>
                  </div>
                  <div className="text-sm font-semibold tabular-nums text-amber-600 dark:text-amber-400">
                    {j.total_pubs} pubs
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition" />
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>

      <CardFooter className="pt-3 bg-gradient-to-t from-slate-50/50 to-transparent dark:from-slate-900/50">
        <Link href="/journals" className="text-sm font-medium text-amber-700 dark:text-amber-400 hover:text-amber-900 dark:hover:text-amber-300 underline underline-offset-4">
          View full leaderboard
        </Link>
      </CardFooter>
    </Card>
  );
}