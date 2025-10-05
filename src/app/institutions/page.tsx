"use client";

import { useEffect, useMemo, useState } from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Skeleton } from "@/components/ui/skeleton";
import { Info, Building2 } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

type InstitutionRow = {
  institution_id: number;
  institution_name: string;
  pubs_raw: number;
  cites_raw: number;
  intl_collab_pubs: number;
  local_collab_pubs: number;
  avg_authors: number;
  rank_pubs?: number;
  rank_cites?: number;
  rank_intl_collab?: number;
  rank_local_collab?: number;
  rank_avg_authors?: number;
};

const numberFmt = new Intl.NumberFormat();

type WindowOpt = "all" | "30d" | "7d";
type SortOpt = "pubs" | "cites" | "intl" | "local" | "authors";

export default function InstitutionsPage() {
  const [rows, setRows] = useState<InstitutionRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const [win, setWin] = useState<WindowOpt>("all");
  const [sort, setSort] = useState<SortOpt>("pubs");

  const query = useMemo(() => {
    const params = new URLSearchParams({
      limit: "500",
      window: win,
      sort,
    });
    return `/api/universities/weekly?${params.toString()}`;
  }, [win, sort]);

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

  const metricLabel = (k: SortOpt) =>
    k === "pubs" ? "Publications" :
    k === "cites" ? "Citations" :
    k === "intl" ? "Intl Collab" :
    k === "local" ? "Local Collab" : "Avg Authors";

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-slate-50/30 to-white dark:from-slate-950 dark:via-slate-900/50 dark:to-slate-950">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10">
        {/* Enhanced Header */}
        <div className="mb-8 rounded-2xl border-2 border-blue-200 dark:border-blue-800 bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-blue-950 dark:via-slate-900 dark:to-indigo-950 shadow-lg p-6 sm:p-8">
          <div className="h-[3px] w-full rounded-t-2xl mb-5 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500" />
          
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Building2 className="h-8 w-8 text-blue-600 dark:text-blue-400" />
                <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-slate-100">
                  University Rankings
                </h1>
                <TooltipProvider delayDuration={150}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button aria-label="Methodology" className="text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200">
                        <Info className="h-5 w-5" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="top" className="max-w-sm text-xs leading-snug">
                      Institution rankings are based on ET-affiliated works: total publications, citations,
                      international/local collaboration counts, and average authors per paper. Updated when data refreshes.
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mb-2">
                Ethiopian institutions ranked by research output and collaboration metrics
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Toggle between different metrics and time windows
              </p>
            </div>

            {/* Controls */}
            <div className="flex flex-col gap-3 sm:items-end">
              {/* Window */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Window</span>
                <TooltipProvider delayDuration={150}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button aria-label="Window info" className="text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200">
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
                <ToggleGroup type="single" value={win} onValueChange={(v) => v && setWin(v as WindowOpt)} className="bg-white dark:bg-slate-800 rounded-lg shadow-sm">
                  <ToggleGroupItem value="all" className="px-4 text-xs data-[state=on]:bg-blue-600 data-[state=on]:text-white">
                    All-time
                  </ToggleGroupItem>
                  <ToggleGroupItem value="30d" className="px-4 text-xs data-[state=on]:bg-blue-600 data-[state=on]:text-white">
                    30d
                  </ToggleGroupItem>
                  <ToggleGroupItem value="7d" className="px-4 text-xs data-[state=on]:bg-blue-600 data-[state=on]:text-white">
                    7d
                  </ToggleGroupItem>
                </ToggleGroup>
              </div>

              {/* Sort */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Sort</span>
                <TooltipProvider delayDuration={150}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button aria-label="Sort metrics info" className="text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200">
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
                <ToggleGroup type="single" value={sort} onValueChange={(v) => v && setSort(v as SortOpt)} className="bg-white dark:bg-slate-800 rounded-lg shadow-sm">
                  <ToggleGroupItem value="pubs" className="px-4 text-xs data-[state=on]:bg-blue-600 data-[state=on]:text-white">
                    Pubs
                  </ToggleGroupItem>
                  <ToggleGroupItem value="cites" className="px-4 text-xs data-[state=on]:bg-blue-600 data-[state=on]:text-white">
                    Cites
                  </ToggleGroupItem>
                  <ToggleGroupItem value="intl" className="px-4 text-xs data-[state=on]:bg-blue-600 data-[state=on]:text-white">
                    Intl
                  </ToggleGroupItem>
                  <ToggleGroupItem value="local" className="px-4 text-xs data-[state=on]:bg-blue-600 data-[state=on]:text-white">
                    Local
                  </ToggleGroupItem>
                  <ToggleGroupItem value="authors" className="px-4 text-xs data-[state=on]:bg-blue-600 data-[state=on]:text-white">
                    Authors
                  </ToggleGroupItem>
                </ToggleGroup>
              </div>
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
                <Skeleton className="h-4 w-64" />
                <div className="ml-auto flex gap-3">
                  <Skeleton className="h-4 w-12" />
                  <Skeleton className="h-4 w-12" />
                  <Skeleton className="h-4 w-12" />
                  <Skeleton className="h-4 w-12" />
                  <Skeleton className="h-4 w-12" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border-2 border-slate-200 dark:border-slate-700 shadow-lg max-h-[70vh] overflow-y-auto">
            <table className="w-full text-sm bg-white dark:bg-slate-900">
              <thead className="sticky top-0 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/50 dark:to-indigo-950/50 backdrop-blur-sm">
                <tr className="border-b-2 border-blue-200 dark:border-blue-800">
                  <th className="px-4 py-3 text-left w-12 font-bold">#</th>
                  <th className="px-4 py-3 text-left font-bold">Institution</th>
                  <th className={`px-4 py-3 text-right font-bold ${sort === "pubs" ? "text-blue-600 dark:text-blue-400" : ""}`}>Pubs</th>
                  <th className={`px-4 py-3 text-right font-bold ${sort === "cites" ? "text-blue-600 dark:text-blue-400" : ""}`}>Cites</th>
                  <th className={`px-4 py-3 text-right font-bold ${sort === "intl" ? "text-blue-600 dark:text-blue-400" : ""}`}>Intl</th>
                  <th className={`px-4 py-3 text-right font-bold ${sort === "local" ? "text-blue-600 dark:text-blue-400" : ""}`}>Local</th>
                  <th className={`px-4 py-3 text-right font-bold ${sort === "authors" ? "text-blue-600 dark:text-blue-400" : ""}`}>Authors</th>
                </tr>
              </thead>
              <tbody>
                {(rows || []).map((inst, idx) => (
                  <tr key={inst.institution_id} className="border-b border-slate-100 dark:border-slate-800 hover:bg-blue-50/50 dark:hover:bg-blue-950/20 transition">
                    <td className="px-4 py-3 text-left tabular-nums text-slate-500 dark:text-slate-400 font-semibold">#{idx + 1}</td>
                    <td className="px-4 py-3 text-left font-medium text-slate-900 dark:text-slate-100">{inst.institution_name}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{numberFmt.format(inst.pubs_raw)}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{numberFmt.format(inst.cites_raw)}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{numberFmt.format(inst.intl_collab_pubs)}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{numberFmt.format(inst.local_collab_pubs)}</td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {inst.avg_authors != null ? numberFmt.format(Number(inst.avg_authors.toFixed(1))) : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="mt-4 text-xs text-slate-600 dark:text-slate-400">
          Showing top {rows?.length ?? 0} institutions — sorted by <strong>{metricLabel(sort)}</strong> in the{" "}
          <strong>{win === "all" ? "All-time" : win === "30d" ? "last 30 days" : "last 7 days"}</strong> window.
        </div>
      </div>
    </div>
  );
}