// src/components/home/top_authors-card.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronRight, Award, Info } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

type Row = {
  author_id: string;
  display_name: string;
  institution_name?: string | null;
  orcid?: string | null;
  pubs: number;
  cites: number;
};

type Win = "all" | "24m";
type Sort = "cites" | "pubs";

const nf = new Intl.NumberFormat();

export default function TopAuthorsCard({ refreshKey }: { refreshKey?: number }) {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [win, setWin] = useState<Win>("all");
  const [sort, setSort] = useState<Sort>("cites");

  const query = useMemo(() => {
    const params = new URLSearchParams({
      limit: "10",
      window: win,
      _t: String(Date.now()),
    });
    return `/api/authors/top?${params.toString()}`;
  }, [win, refreshKey]);

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      try {
        const res = await fetch(query, { cache: "no-store" });
        if (!res.ok) throw new Error("Failed to load top authors");
        const data: Row[] = await res.json();
        if (alive) setRows(data);
      } catch {
        if (alive) setRows([]);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [query]);

  return (
    <Card className="rounded-2xl border-2 border-slate-200 bg-white shadow-lg hover:shadow-2xl transition-all duration-300 dark:bg-slate-900 dark:border-slate-700">
      <div className="h-[3px] w-full rounded-t-2xl bg-[linear-gradient(90deg,#0F9D58,#F4B400,#DB4437)]" />
      <CardHeader className="pb-3 bg-gradient-to-b from-emerald-50/50 to-transparent dark:from-emerald-950/20">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-[var(--eri-emerald)]" />
            <CardTitle className="text-xl font-semibold">Top Authors</CardTitle>
            <TooltipProvider delayDuration={150}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button aria-label="Methodology" className="text-muted-foreground hover:text-foreground">
                    <Info className="h-4 w-4" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="top" className="max-w-sm text-xs leading-snug">
                  All-time or last 24 months. Authors are included when they list an Ethiopian affiliation.
                  Publications and citations are summed over the selected window. Links open ORCID where available.
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Window</span>
              <ToggleGroup type="single" value={win} onValueChange={(v) => v && setWin(v as Win)}>
                <ToggleGroupItem value="all" className="px-3">All-time</ToggleGroupItem>
                <ToggleGroupItem value="24m" className="px-3">24m</ToggleGroupItem>
              </ToggleGroup>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Sort</span>
              <ToggleGroup type="single" value={sort} onValueChange={(v) => v && setSort(v as Sort)}>
                <ToggleGroupItem value="cites" className="px-3">Citations</ToggleGroupItem>
                <ToggleGroupItem value="pubs" className="px-3">Publications</ToggleGroupItem>
              </ToggleGroup>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex items-center justify-between rounded-lg bg-white/50 p-3 dark:bg-white/5">
                <Skeleton className="h-4 w-8" />
                <div className="flex-1 px-3">
                  <Skeleton className="h-4 w-40" />
                </div>
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-4" />
              </div>
            ))}
          </div>
        ) : (
          <ul className="divide-y divide-border rounded-xl overflow-hidden shadow-inner bg-gradient-to-b from-slate-50 to-white dark:from-slate-900 dark:to-slate-800">
            {(rows ?? []).map((a, idx) => {
              const rank = idx + 1;
              const href = a.orcid
                ? `https://orcid.org/${a.orcid.replace(/^https?:\/\/orcid\.org\//, "")}`
                : undefined;

              return (
                <li key={a.author_id} className="group bg-white/90 backdrop-blur-sm dark:bg-slate-800/90 border-l-4 border-transparent hover:border-emerald-500 transition-all">
                  <a
                    href={href || undefined}
                    target={href ? "_blank" : undefined}
                    rel={href ? "noopener noreferrer" : undefined}
                    className="flex items-center gap-3 px-4 py-4 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/30"
                    title={href ? "Open ORCID profile" : a.display_name}
                  >
                    <div className="w-8 shrink-0 text-sm font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">#{rank}</div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-semibold text-slate-900 dark:text-slate-100">{a.display_name}</div>
                      <div className="truncate text-xs text-muted-foreground">
                        {a.institution_name || "—"} • {nf.format(a.pubs)} pubs | {nf.format(a.cites)} cites
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                  </a>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>

      <CardFooter className="pt-3 bg-gradient-to-t from-slate-50/50 to-transparent dark:from-slate-900/50">
        <Link href="/rankings/authors" className="text-sm font-medium text-emerald-700 dark:text-emerald-400 hover:text-emerald-900 dark:hover:text-emerald-300 underline underline-offset-4">
          View full leaderboard (Top 500)
        </Link>
      </CardFooter>
    </Card>
  );
}