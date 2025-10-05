"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertTriangle, BookOpen, ExternalLink, HelpCircle, Landmark, User2 } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

type WorkRow = {
  work_id: string;
  doi: string | null;
  title: string | null;
  pub_date: string | null;
  cited_by_count: number | null;
  retraction_date: string | null;
  retraction_reasons: string[] | null;
  authors: string[] | null;
  et_institutions: string[] | null;
  read_url?: string | null;
};

type OrderOpt = "recent" | "cited" | "title";
const nf = new Intl.NumberFormat();

function ReasonBadge({ text }: { text: string }) {
  const t = text.trim();
  const palette: Record<string, string> = {
    plagiarism: "bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-200",
    error: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200",
    ethics: "bg-fuchsia-100 text-fuchsia-800 dark:bg-fuchsia-900/40 dark:text-fuchsia-200",
    misconduct: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200",
    publisher: "bg-slate-200 text-slate-900 dark:bg-slate-700 dark:text-white",
  };
  const key = Object.keys(palette).find((k) => t.toLowerCase().includes(k)) || "publisher";
  return <span className={`rounded-full px-2 py-0.5 text-xs ${palette[key]} whitespace-nowrap`}>{t}</span>;
}

export default function RetractionsCard({ refreshKey }: { refreshKey?: number }) {
  const [order, setOrder] = useState<OrderOpt>("recent");
  const [rows, setRows] = useState<WorkRow[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const endpoint = useMemo(() => {
    const qs = new URLSearchParams({ 
      kind: "works", 
      limit: "10", 
      order,
      _t: String(Date.now())
    }).toString();
    return `/api/retractions?${qs}`;
  }, [order, refreshKey]);

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(endpoint, { cache: "no-store" });
        const ct = res.headers.get("content-type") || "";
        if (!ct.includes("application/json")) {
          const text = await res.text();
          throw new Error(`API did not return JSON (${res.status}). First bytes: ${text.slice(0,120)}`);
        }
        const json = await res.json();
        if (!res.ok) throw new Error(json?.error || "Failed to load");
        if (alive) setRows(Array.isArray(json) ? json : []);
      } catch (e: any) {
        if (alive) { setRows([]); setError(e?.message || "Failed to load"); }
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [endpoint]);

  return (
    <Card className="rounded-2xl border-2 border-rose-200 bg-white shadow-lg hover:shadow-2xl transition-all duration-300 dark:bg-slate-900 dark:border-rose-900/50">
      <div className="h-[3px] w-full rounded-t-2xl bg-[linear-gradient(90deg,#DB4437,#F4B400,#0F9D58)]" />
      <CardHeader className="pb-3 bg-gradient-to-b from-rose-50/50 to-transparent dark:from-rose-950/20">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <CardTitle className="text-xl font-semibold flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-rose-600" />
              Retracted Papers (Ethiopia-affiliated)
            </CardTitle>

            <TooltipProvider delayDuration={150}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button aria-label="Methodology" className="text-muted-foreground hover:text-foreground">
                    <HelpCircle className="h-4 w-4" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="top" className="max-w-sm text-xs leading-snug">
                  Shows retracted papers with at least one Ethiopian institution on the author list.
                  "Recent" uses retraction date (fallback: publication date). Reasons are from OpenAlex/Crossref metadata.
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">Order by</span>
            <ToggleGroup type="single" value={order} onValueChange={(v) => v && setOrder(v as OrderOpt)}>
              <ToggleGroupItem value="recent" className="px-3">Recent</ToggleGroupItem>
              <ToggleGroupItem value="cited" className="px-3">Citations</ToggleGroupItem>
              <ToggleGroupItem value="title" className="px-3">Title</ToggleGroupItem>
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
                <Skeleton className="h-4 w-10" />
                <div className="flex-1 px-3 space-y-2">
                  <Skeleton className="h-4 w-64" />
                  <Skeleton className="h-3 w-44" />
                </div>
                <Skeleton className="h-4 w-24" />
              </div>
            ))}
          </div>
        ) : (
          <ul className="divide-y divide-border rounded-xl overflow-hidden shadow-inner bg-gradient-to-b from-slate-50 to-white dark:from-slate-900 dark:to-slate-800">
            {(rows ?? []).map((r, idx) => {
              const reasons = Array.isArray(r.retraction_reasons) ? r.retraction_reasons : [];
              const authors = r.authors?.slice(0, 2) ?? [];
              const moreAuthors = Math.max(0, (r.authors?.length ?? 0) - authors.length);
              const insts = r.et_institutions?.slice(0, 2) ?? [];
              const moreInsts = Math.max(0, (r.et_institutions?.length ?? 0) - insts.length);
              const readUrl = r.read_url ?? (r.doi ? `https://doi.org/${r.doi}` : r.work_id);

              return (
                <li key={r.work_id} className="group bg-white/90 backdrop-blur-sm dark:bg-slate-800/90 border-l-4 border-transparent hover:border-rose-500 transition-all">
                  <div className="flex items-start gap-3 px-4 py-4 hover:bg-rose-50/30 dark:hover:bg-rose-950/20">
                    <div className="w-8 shrink-0 text-sm font-bold text-rose-600 dark:text-rose-400 tabular-nums pt-1">#{idx + 1}</div>
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold leading-snug text-slate-900 dark:text-slate-100">{r.title || "—"}</div>

                      <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <User2 className="h-3.5 w-3.5" />
                          {authors.join(", ")}{moreAuthors ? ` +${moreAuthors}` : ""}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Landmark className="h-3.5 w-3.5" />
                          {insts.join(", ")}{moreInsts ? ` +${moreInsts}` : ""}
                        </span>
                        <span>Pub: {r.pub_date ?? "—"}</span>
                        <span className="font-medium text-rose-700 dark:text-rose-300">Retracted: {r.retraction_date ?? "—"}</span>
                        {typeof r.cited_by_count === "number" && <span>Cites: {nf.format(r.cited_by_count)}</span>}
                      </div>

                      {reasons.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-2">
                          {reasons.map((reason, i) => (
                            <ReasonBadge key={i} text={reason} />
                          ))}
                        </div>
                      )}

                      <div className="mt-2">
                        <a
                          href={readUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 rounded-md border-2 border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          <BookOpen className="h-4 w-4" />
                          Read the paper
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>

      <CardFooter className="pt-3 bg-gradient-to-t from-slate-50/50 to-transparent dark:from-slate-900/50">
        <Link href="/retractions" className="text-sm font-medium text-rose-700 dark:text-rose-400 hover:text-rose-900 dark:hover:text-rose-300 underline underline-offset-4">
          View full list & university leaderboard
        </Link>
      </CardFooter>
    </Card>
  );
}