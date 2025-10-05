"use client";

import { useEffect, useMemo, useState } from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Skeleton } from "@/components/ui/skeleton";
import { HelpCircle, Award, BookOpen } from "lucide-react";

type JournalRow = {
  journal_name: string;
  total_pubs: number;
  publication_year?: number;
  pub_month?: string;
};

type WindowOpt = "all" | "yearly" | "monthly";

export default function JournalsLeaderboardPage() {
  const [rows, setRows] = useState<JournalRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [win, setWin] = useState<WindowOpt>("all");
  const [year] = useState<string>("2023");
  const [month] = useState<string>("2024-07");

  const query = useMemo(() => {
    const params = new URLSearchParams({ limit: "100", window: win });
    if (win === "yearly") params.set("year", year);
    if (win === "monthly") params.set("month", month);
    return `/api/journals/top?${params.toString()}`;
  }, [win, year, month]);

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
    return () => {
      alive = false;
    };
  }, [query]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-slate-50/30 to-white dark:from-slate-950 dark:via-slate-900/50 dark:to-slate-950">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10">
        {/* Enhanced Header */}
        <div className="mb-8 rounded-2xl border-2 border-amber-200 dark:border-amber-800 bg-gradient-to-br from-amber-50 via-white to-yellow-50 dark:from-amber-950 dark:via-slate-900 dark:to-yellow-950 shadow-lg p-6 sm:p-8">
          <div className="h-[3px] w-full rounded-t-2xl mb-5 bg-gradient-to-r from-amber-500 via-yellow-500 to-orange-500" />

          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <BookOpen className="h-8 w-8 text-amber-600 dark:text-amber-400" />
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
                  Top 100 Journals
                </h1>
                <TooltipProvider delayDuration={150}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button aria-label="Methodology" className="text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200">
                        <HelpCircle className="h-5 w-5" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="top" className="max-w-sm text-xs leading-snug">
                      Journals ranked by total publications with at least one Ethiopian-affiliated author.
                      Toggle between All-time, Yearly, and Monthly views.
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mb-2">
                Where Ethiopian researchers publish their work most frequently
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Ranked by Ethiopian-affiliated publications
              </p>
            </div>

            {/* Window Toggle */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Window</span>
              <ToggleGroup type="single" value={win} onValueChange={(v) => v && setWin(v as WindowOpt)} className="bg-white dark:bg-slate-800 rounded-lg shadow-sm">
                <ToggleGroupItem value="all" className="px-4 text-xs data-[state=on]:bg-amber-600 data-[state=on]:text-white">
                  All-time
                </ToggleGroupItem>
                <ToggleGroupItem value="yearly" className="px-4 text-xs data-[state=on]:bg-amber-600 data-[state=on]:text-white">
                  Yearly
                </ToggleGroupItem>
                <ToggleGroupItem value="monthly" className="px-4 text-xs data-[state=on]:bg-amber-600 data-[state=on]:text-white">
                  Monthly
                </ToggleGroupItem>
              </ToggleGroup>
            </div>
          </div>
        </div>

        {error && <div className="mb-4 rounded-lg border-2 border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/30 p-4 text-sm text-red-700 dark:text-red-300">{error}</div>}

        {/* Table */}
        {loading ? (
          <div className="space-y-2">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 rounded-lg bg-white/50 p-3 dark:bg-white/5">
                <Skeleton className="h-4 w-8" />
                <Skeleton className="h-4 w-96 max-w-full flex-1" />
                <Skeleton className="h-4 w-12 ml-auto" />
              </div>
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border-2 border-slate-200 dark:border-slate-700 shadow-lg max-h-[70vh] overflow-y-auto">
            <table className="w-full text-sm bg-white dark:bg-slate-900">
              <thead className="sticky top-0 bg-gradient-to-r from-amber-50 to-yellow-50 dark:from-amber-950/50 dark:to-yellow-950/50 backdrop-blur-sm">
                <tr className="border-b-2 border-amber-200 dark:border-amber-800">
                  <th className="px-4 py-3 text-left w-12 font-bold">#</th>
                  <th className="px-4 py-3 text-left font-bold">Journal</th>
                  <th className="px-4 py-3 text-right font-bold">Publications</th>
                  {win === "yearly" && <th className="px-4 py-3 text-right font-bold">Year</th>}
                  {win === "monthly" && <th className="px-4 py-3 text-right font-bold">Month</th>}
                </tr>
              </thead>
              <tbody>
                {rows.map((j, idx) => {
                  const medal =
                    idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : null;
                  return (
                    <tr key={`${j.journal_name}-${idx}`} className="border-b border-slate-100 dark:border-slate-800 hover:bg-amber-50/50 dark:hover:bg-amber-950/20 transition">
                      <td className="px-4 py-3 tabular-nums text-slate-500 dark:text-slate-400 font-semibold">
                        {medal || `#${idx + 1}`}
                      </td>
                      <td className="px-4 py-3 truncate max-w-[18rem] sm:max-w-none font-medium text-slate-900 dark:text-slate-100">
                        {j.journal_name}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums font-bold text-amber-600 dark:text-amber-400">{j.total_pubs}</td>
                      {win === "yearly" && <td className="px-4 py-3 text-right text-slate-600 dark:text-slate-300">{j.publication_year}</td>}
                      {win === "monthly" && <td className="px-4 py-3 text-right text-slate-600 dark:text-slate-300">{j.pub_month}</td>}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="mt-4 text-xs text-slate-600 dark:text-slate-400">
          Showing <strong>Top 100</strong> journals — ranked by Ethiopian-affiliated publications (
          {win === "all" ? "All-time" : win} window).
        </div>
      </div>
    </div>
  );
}