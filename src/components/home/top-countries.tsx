// src/home/top-countries.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Skeleton } from "@/components/ui/skeleton";
import { Globe2, Landmark, Users2, TrendingUp, HelpCircle, ExternalLink, Award } from "lucide-react";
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

export default function CombinedCollabCard({ refreshKey }: { refreshKey?: number }) {
  const [win, setWin] = useState<WindowOpt>("all");
  const [sort, setSort] = useState<SortOpt>("intl");
  const [foreign, setForeign] = useState<ForeignRow[] | null>(null);
  const [modes, setModes] = useState<ModeRow[] | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [err, setErr] = useState<string | null>(null);

  const endpoint = useMemo(() => {
    const qs = new URLSearchParams({
      kind: "combined",
      window: win,
      sort,
      limit_foreign: "10",
      limit_modes: "10",
      _t: String(Date.now())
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
    return () => {
      alive = false;
    };
  }, [endpoint, refreshKey]);

  return (
    <Card className="rounded-2xl border-2 border-slate-200 bg-white shadow-lg hover:shadow-2xl transition-all duration-300 dark:bg-slate-900 dark:border-slate-700">
      <div className="h-[3px] w-full rounded-t-2xl bg-[linear-gradient(90deg,#0F9D58,#F4B400,#DB4437)]" />
      <CardHeader className="pb-3 bg-gradient-to-b from-pink-50/50 to-transparent dark:from-pink-950/20">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <CardTitle className="text-xl font-semibold">Collaboration Snapshot</CardTitle>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Window</span>
              <ToggleGroup type="single" value={win} onValueChange={(v) => v && setWin(v as WindowOpt)}>
                <ToggleGroupItem value="all" className="px-3">All-time</ToggleGroupItem>
                <ToggleGroupItem value="30d" className="px-3">30d</ToggleGroupItem>
                <ToggleGroupItem value="7d" className="px-3">7d</ToggleGroupItem>
              </ToggleGroup>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Sort ET institutions by</span>
              <ToggleGroup type="single" value={sort} onValueChange={(v) => v && setSort(v as SortOpt)}>
                <ToggleGroupItem value="intl" className="px-3">International</ToggleGroupItem>
                <ToggleGroupItem value="local" className="px-3">Local</ToggleGroupItem>
              </ToggleGroup>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        {err && <div className="mb-3 text-sm text-destructive">{err}</div>}

        {loading ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {[0, 1].map((k) => (
              <div key={k} className="space-y-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="rounded-xl bg-white/50 p-4 dark:bg-white/5">
                    <Skeleton className="h-20 w-full" />
                  </div>
                ))}
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* LEFT: Top foreign universities - CLEAN LIST */}
            <section aria-labelledby="intl-title" className="rounded-xl bg-gradient-to-br from-pink-50/80 to-purple-50/60 p-5 dark:from-pink-950/20 dark:to-purple-950/20 border-2 border-pink-200 dark:border-pink-800 shadow-md">
              <div className="mb-4 flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-pink-600 text-white shadow-md">
                  <Globe2 className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <h3 id="intl-title" className="font-bold text-slate-900 dark:text-slate-100 leading-tight">Top International Partners</h3>
                  <p className="text-xs text-muted-foreground">Global universities collaborating with Ethiopia</p>
                </div>

                <TooltipProvider delayDuration={150}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button aria-label="What this means" className="text-muted-foreground hover:text-foreground">
                        <HelpCircle className="h-4 w-4" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="top" className="max-w-sm text-xs leading-snug">
                      Counts foreign universities that co-authored with Ethiopian-affiliated works.
                      Each distinct paper counts once per foreign institution on it.
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>

              {/* Clean list for all items */}
              <div className="space-y-2">
                {foreign?.map((r, idx) => (
                  <div key={r.foreign_inst_id} className="group relative rounded-lg bg-white/90 dark:bg-slate-800/90 p-3 shadow-sm hover:shadow-md border border-pink-200/50 dark:border-pink-800/50 hover:border-pink-400 dark:hover:border-pink-600 transition-all">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-pink-100 to-pink-200 dark:from-pink-900 dark:to-pink-800 text-pink-700 dark:text-pink-300 font-bold shadow-sm">
                        #{idx + 1}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-semibold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2 line-clamp-1">
                          <span className="text-lg">{countryFlag(r.country_code)}</span>
                          <span className="truncate">{r.foreign_inst_name}</span>
                        </div>
                        <div className="text-xs text-muted-foreground mt-0.5">
                          {r.country_code || "—"}
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <div className="text-lg font-bold text-pink-600 dark:text-pink-400 tabular-nums">{nf.format(r.works_count)}</div>
                        <div className="text-[10px] text-muted-foreground uppercase">works</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 text-center">
                <Link href="/countries" className="inline-flex items-center gap-1.5 text-sm font-medium text-pink-700 dark:text-pink-400 hover:text-pink-900 dark:hover:text-pink-300 underline underline-offset-4">
                  View Top 100 Leaderboard
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </div>
            </section>

            {/* RIGHT: ET institutions - ENHANCED BARS */}
            <section aria-labelledby="modes-title" className="rounded-xl bg-gradient-to-br from-emerald-50/80 to-teal-50/60 p-5 dark:from-emerald-950/20 dark:to-teal-950/20 border-2 border-emerald-200 dark:border-emerald-800 shadow-md">
              <div className="mb-4 flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 text-white shadow-md">
                  <TrendingUp className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <h3 id="modes-title" className="font-bold text-slate-900 dark:text-slate-100 leading-tight">Ethiopian Collaboration Modes</h3>
                  <p className="text-xs text-muted-foreground">International vs Local partnerships</p>
                </div>

                <TooltipProvider delayDuration={150}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button aria-label="How modes are defined" className="text-muted-foreground hover:text-foreground">
                        <HelpCircle className="h-4 w-4" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="top" className="max-w-sm text-xs leading-snug">
                      <b>International</b>: ≥1 Ethiopian + ≥1 non-Ethiopian institution.{" "}
                      <b>Local</b>: ≥2 Ethiopian institutions, no foreign.
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>

              {/* Enhanced visual cards */}
              <div className="space-y-3">
                {modes?.slice(0, 10).map((r, idx) => {
                  const intl = r.local_international_works ?? 0;
                  const local = r.local_local_works ?? 0;
                  const total = Math.max(1, intl + local);
                  const intlPct = (intl / total) * 100;

                  return (
                    <div key={r.et_inst_id} className="group relative rounded-xl bg-white/95 dark:bg-slate-800/95 p-4 shadow-sm hover:shadow-lg border-2 border-transparent hover:border-emerald-400 dark:hover:border-emerald-600 transition-all">
                      {/* Rank badge */}
                      <div className="absolute -left-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-emerald-700 text-white text-xs font-bold shadow-md">
                        {idx + 1}
                      </div>

                      <div className="pl-6">
                        {/* Institution name */}
                        <div className="mb-2 flex items-center gap-2">
                          <Users2 className="h-4 w-4 text-emerald-700 shrink-0" />
                          <span className="font-semibold text-sm text-slate-900 dark:text-slate-100 line-clamp-1">{r.et_inst_name}</span>
                        </div>

                        {/* Stats row */}
                        <div className="mb-2 flex items-center justify-between text-xs">
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-1">
                              <div className="h-2.5 w-2.5 rounded-full bg-blue-600"></div>
                              <span className="text-muted-foreground">Intl:</span>
                              <span className="font-bold tabular-nums text-blue-700 dark:text-blue-400">{nf.format(intl)}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <div className="h-2.5 w-2.5 rounded-full bg-emerald-600"></div>
                              <span className="text-muted-foreground">Local:</span>
                              <span className="font-bold tabular-nums text-emerald-700 dark:text-emerald-400">{nf.format(local)}</span>
                            </div>
                          </div>
                          <div className="rounded-full bg-slate-100 dark:bg-slate-700 px-2 py-0.5">
                            <span className="font-bold tabular-nums text-slate-700 dark:text-slate-300">{Math.round(intlPct)}%</span>
                            <span className="text-muted-foreground ml-1">intl</span>
                          </div>
                        </div>

                        {/* Enhanced progress bar */}
                        <div className="relative h-3 w-full rounded-full bg-slate-200 dark:bg-slate-700 shadow-inner overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-blue-600 via-blue-500 to-blue-600 shadow-sm transition-all duration-500"
                            style={{ width: `${intlPct}%` }}
                          />
                          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-pulse"></div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 text-center">
                <Link href="/countries" className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 dark:text-emerald-400 hover:text-emerald-900 dark:hover:text-emerald-300 underline underline-offset-4">
                  View Detailed Breakdown
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </div>
            </section>
          </div>
        )}
      </CardContent>

      <CardFooter className="pt-3 bg-gradient-to-t from-slate-50/50 to-transparent dark:from-slate-900/50">
        <p className="text-xs text-muted-foreground">
          Counts are distinct works. "International" = ET + ≥1 non-ET; "Local" = ≥2 ET, no non-ET. Data refreshed weekly from OpenAlex.
        </p>
      </CardFooter>
    </Card>
  );
}