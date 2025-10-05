// src/app/countries/page.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Skeleton } from "@/components/ui/skeleton";
import { Globe2, Landmark, TrendingUp, HelpCircle, Award, Users2, BarChart3 } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

type ForeignRow = {
  foreign_inst_id: string;
  foreign_inst_name: string;
  country_code: string | null;
  works_count: number;
  last_pub_date: string | null;
};

type ModeRow = {
  et_inst_id: string;
  et_inst_name: string;
  local_local_works: number;
  local_international_works: number;
  last_pub_date: string | null;
};

type WindowOpt = "all" | "30d" | "7d";
type SortOpt = "intl" | "local";
const nf = new Intl.NumberFormat();

function countryFlag(cc?: string | null) {
  const code = (cc || "").toUpperCase();
  if (!/^[A-Z]{2}$/.test(code)) return "🌐";
  const A = 0x1f1e6;
  return String.fromCodePoint(...[...code].map((c) => A + (c.charCodeAt(0) - 65)));
}

export default function CountriesAndModesPage() {
  const [win, setWin] = useState<WindowOpt>("all");
  const [sort, setSort] = useState<SortOpt>("intl");
  const [foreign, setForeign] = useState<ForeignRow[] | null>(null);
  const [modes, setModes] = useState<ModeRow[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const endpoint = useMemo(() => {
    const qs = new URLSearchParams({
      kind: "combined",
      window: win,
      sort,
      limit_foreign: "100",
      limit_modes: "100",
    }).toString();
    return `/api/countries?${qs}`;
  }, [win, sort]);

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      setErr(null);
      try {
        const res = await fetch(endpoint, { cache: "no-store" });
        const json = await res.json();
        if (!res.ok) throw new Error(json?.error || "Failed to load");
        if (!alive) return;
        setForeign(Array.isArray(json?.foreign) ? json.foreign : []);
        setModes(Array.isArray(json?.modes) ? json.modes : []);
      } catch (e: any) {
        if (alive) {
          setForeign([]);
          setModes([]);
          setErr(e?.message || "Failed to load");
        }
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [endpoint]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-slate-50/30 to-white dark:from-slate-950 dark:via-slate-900/50 dark:to-slate-950">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10">
        {/* Enhanced Page Header */}
        <div className="mb-8 rounded-2xl border-2 border-emerald-200 dark:border-emerald-800 bg-gradient-to-br from-emerald-50 via-white to-blue-50 dark:from-emerald-950 dark:via-slate-900 dark:to-blue-950 shadow-lg p-6 sm:p-8">
          <div className="h-[3px] w-full rounded-t-2xl mb-5 bg-gradient-to-r from-emerald-500 via-blue-500 to-indigo-500" />
          
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Globe2 className="h-8 w-8 text-emerald-600 dark:text-emerald-400" />
                <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-slate-100">
                  International Collaboration Rankings
                </h1>
                <TooltipProvider delayDuration={150}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button aria-label="Methodology" className="text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200">
                        <HelpCircle className="h-5 w-5" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="top" className="max-w-sm text-xs leading-snug">
                      Rankings of international collaborating institutions and Ethiopian institutions by collaboration patterns.
                      Updated when data refreshes.
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mb-2">
                Explore Ethiopia's top foreign research partners and how Ethiopian institutions
                balance international and local collaborations
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Toggle between different time windows and sorting options
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Window</span>
                <ToggleGroup type="single" value={win} onValueChange={(v) => v && setWin(v as WindowOpt)} className="bg-white dark:bg-slate-800 rounded-lg shadow-sm">
                  <ToggleGroupItem value="all" className="px-4 text-xs data-[state=on]:bg-emerald-600 data-[state=on]:text-white">All-time</ToggleGroupItem>
                  <ToggleGroupItem value="30d" className="px-4 text-xs data-[state=on]:bg-emerald-600 data-[state=on]:text-white">30d</ToggleGroupItem>
                  <ToggleGroupItem value="7d" className="px-4 text-xs data-[state=on]:bg-emerald-600 data-[state=on]:text-white">7d</ToggleGroupItem>
                </ToggleGroup>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Sort ET by</span>
                <ToggleGroup type="single" value={sort} onValueChange={(v) => v && setSort(v as SortOpt)} className="bg-white dark:bg-slate-800 rounded-lg shadow-sm">
                  <ToggleGroupItem value="intl" className="px-4 text-xs data-[state=on]:bg-blue-600 data-[state=on]:text-white">International</ToggleGroupItem>
                  <ToggleGroupItem value="local" className="px-4 text-xs data-[state=on]:bg-blue-600 data-[state=on]:text-white">Local</ToggleGroupItem>
                </ToggleGroup>
              </div>
            </div>
          </div>
        </div>

        {err && <div className="mb-4 rounded-lg border-2 border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/30 p-4 text-sm text-red-700 dark:text-red-300">{err}</div>}

        {loading ? (
          // Skeleton loading state
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {[0, 1].map((k) => (
              <div key={k} className="space-y-3">
                {Array.from({ length: 10 }).map((_, i) => (
                  <div key={i} className="flex items-center justify-between rounded-lg bg-white/50 p-3 dark:bg-white/5">
                    <Skeleton className="h-4 w-10" />
                    <div className="flex-1 px-3"><Skeleton className="h-4 w-56" /></div>
                    <Skeleton className="h-4 w-24" />
                  </div>
                ))}
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            {/* 🌐 Foreign Collaborators */}
            <section className="rounded-2xl border-2 border-amber-200 dark:border-amber-800 bg-white dark:bg-slate-900 shadow-xl hover:shadow-2xl transition-shadow overflow-hidden">
              <div className="h-1 w-full bg-gradient-to-r from-amber-400 via-orange-400 to-red-400" />
              
              <header className="px-6 py-5 flex items-center gap-3 bg-gradient-to-br from-amber-50/80 to-orange-50/60 dark:from-amber-950/30 dark:to-orange-950/30 border-b-2 border-amber-200 dark:border-amber-800">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-md">
                  <Landmark className="h-6 w-6" />
                </div>
                <div className="flex-1">
                  <h2 className="font-bold text-xl text-slate-900 dark:text-slate-100 leading-tight">Top Foreign Partners</h2>
                  <p className="text-xs text-muted-foreground">International universities collaborating with Ethiopia</p>
                </div>
                <div className="rounded-full bg-amber-100 dark:bg-amber-900/30 px-3 py-1 text-sm font-bold text-amber-700 dark:text-amber-300">
                  Top {foreign?.length ?? 0}
                </div>
              </header>

              {/* Scrollable list for all entries */}
              <div className="max-h-[calc(100vh-350px)] overflow-y-auto">
                <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                  {foreign?.map((r, idx) => {
                    const actualRank = idx + 1;
                    const isTop10 = actualRank <= 10;
                    
                    return (
                      <li
                        key={r.foreign_inst_id}
                        className={`flex items-center gap-4 px-6 py-3.5 hover:bg-amber-50/50 dark:hover:bg-amber-950/20 transition group ${isTop10 ? 'bg-amber-50/30 dark:bg-amber-950/10' : ''}`}
                      >
                        <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${isTop10 ? 'bg-gradient-to-br from-amber-100 to-amber-200 dark:from-amber-900 dark:to-amber-800 text-amber-700 dark:text-amber-300 font-bold shadow-sm' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'} text-sm transition`}>
                          #{actualRank}
                        </div>
                        <span className="text-2xl shrink-0">{countryFlag(r.country_code)}</span>
                        <div className="min-w-0 flex-1">
                          <div className="font-semibold text-sm text-slate-900 dark:text-slate-100 truncate">{r.foreign_inst_name}</div>
                          <div className="text-xs text-muted-foreground">{r.country_code || "Unknown"}</div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="font-bold text-base tabular-nums text-amber-600 dark:text-amber-400">
                            {nf.format(r.works_count)}
                          </div>
                          <div className="text-[10px] text-muted-foreground uppercase">works</div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </section>

            {/* 🇪🇹 Ethiopian Institutions Collaboration Modes */}
            <section className="rounded-2xl border-2 border-emerald-200 dark:border-emerald-800 bg-white dark:bg-slate-900 shadow-xl hover:shadow-2xl transition-shadow overflow-hidden">
              <div className="h-1 w-full bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400" />
              
              <header className="px-6 py-5 flex items-center gap-3 bg-gradient-to-br from-emerald-50/80 to-teal-50/60 dark:from-emerald-950/30 dark:to-teal-950/30 border-b-2 border-emerald-200 dark:border-emerald-800">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md">
                  <Users2 className="h-6 w-6" />
                </div>
                <div className="flex-1">
                  <h2 className="font-bold text-xl text-slate-900 dark:text-slate-100 leading-tight">Ethiopian Institutions</h2>
                  <p className="text-xs text-muted-foreground">By collaboration mode: International vs Local</p>
                </div>
                <div className="rounded-full bg-emerald-100 dark:bg-emerald-900/30 px-3 py-1 text-sm font-bold text-emerald-700 dark:text-emerald-300">
                  Top {modes?.length ?? 0}
                </div>
              </header>

              {/* Stats summary */}
              <div className="px-6 pt-4 pb-3 bg-gradient-to-b from-slate-50/50 to-transparent dark:from-slate-800/30">
                <div className="flex items-center justify-center gap-6 text-xs">
                  <div className="flex items-center gap-1.5">
                    <div className="h-3 w-3 rounded-sm bg-gradient-to-br from-blue-500 to-blue-600"></div>
                    <span className="text-muted-foreground">International</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="h-3 w-3 rounded-sm bg-gradient-to-br from-emerald-500 to-emerald-600"></div>
                    <span className="text-muted-foreground">Local</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <BarChart3 className="h-3 w-3 text-slate-500" />
                    <span className="text-muted-foreground">Collaboration mix</span>
                  </div>
                </div>
              </div>

              {/* Scrollable list */}
              <div className="max-h-[calc(100vh-450px)] overflow-y-auto">
                <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                  {modes?.map((r, idx) => {
                    const intl = r.local_international_works ?? 0;
                    const local = r.local_local_works ?? 0;
                    const total = Math.max(1, intl + local);
                    const intlPct = Math.round((intl / total) * 100);
                    const isTop10 = idx < 10;
                    const actualRank = idx + 1;

                    return (
                      <li
                        key={r.et_inst_id}
                        className={`px-6 py-4 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/20 transition group ${isTop10 ? 'bg-emerald-50/30 dark:bg-emerald-950/10' : ''}`}
                      >
                        <div className="flex items-start gap-3 mb-3">
                          <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${isTop10 ? 'bg-gradient-to-br from-emerald-100 to-emerald-200 dark:from-emerald-900 dark:to-emerald-800 text-emerald-700 dark:text-emerald-300 font-bold shadow-sm' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'} text-sm`}>
                            #{actualRank}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-semibold text-sm text-slate-900 dark:text-slate-100 mb-1 line-clamp-1">
                              {r.et_inst_name}
                            </div>
                            <div className="flex items-center gap-4 text-xs mb-2">
                              <div className="flex items-center gap-1">
                                <div className="h-2 w-2 rounded-full bg-blue-600"></div>
                                <span className="text-muted-foreground">Intl:</span>
                                <span className="font-bold tabular-nums text-blue-700 dark:text-blue-400">{nf.format(intl)}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <div className="h-2 w-2 rounded-full bg-emerald-600"></div>
                                <span className="text-muted-foreground">Local:</span>
                                <span className="font-bold tabular-nums text-emerald-700 dark:text-emerald-400">{nf.format(local)}</span>
                              </div>
                            </div>
                            
                            {/* Progress bar */}
                            <div className="flex items-center gap-2">
                              <div className="relative flex-1 h-2.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden shadow-inner">
                                <div
                                  className="h-full bg-gradient-to-r from-blue-600 via-blue-500 to-blue-600 transition-all duration-300"
                                  style={{ width: `${intlPct}%` }}
                                />
                              </div>
                              <div className="rounded-full bg-blue-100 dark:bg-blue-900/30 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:text-blue-400 w-12 text-center">
                                {intlPct}%
                              </div>
                            </div>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}