"use client";

import { useEffect, useMemo, useState } from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertTriangle, BookOpen, ExternalLink, HelpCircle, Landmark, Library, User2 } from "lucide-react";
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

type UniRow = {
  et_inst_id: string;
  et_inst_name: string;
  n_retracted_works: number;
};

type OrderOpt = "recent" | "cited" | "title";
type Tab = "works" | "universities";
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

export default function RetractionsPage() {
  const [tab, setTab] = useState<Tab>("works");

  // Works
  const [order, setOrder] = useState<OrderOpt>("recent");
  const [works, setWorks] = useState<WorkRow[] | null>(null);
  const [loadingWorks, setLoadingWorks] = useState(true);
  const [errWorks, setErrWorks] = useState<string | null>(null);

  // Universities
  const [unis, setUnis] = useState<UniRow[] | null>(null);
  const [loadingUnis, setLoadingUnis] = useState(true);
  const [errUnis, setErrUnis] = useState<string | null>(null);

  const endpointWorks = useMemo(() => {
    const qs = new URLSearchParams({ kind: "works", limit: "2000", order }).toString();
    return `/api/retractions?${qs}`;
  }, [order]);

  const endpointUnis = `/api/retractions?kind=universities&limit=100`;

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoadingWorks(true);
      setErrWorks(null);
      try {
        const res = await fetch(endpointWorks, { cache: "no-store" });
        const ct = res.headers.get("content-type") || "";
        if (!ct.includes("application/json")) {
          const text = await res.text();
          throw new Error(`API did not return JSON (${res.status}). First bytes: ${text.slice(0,120)}`);
        }
        const json = await res.json();
        if (!res.ok) throw new Error(json?.error || "Failed to load");
        if (alive) setWorks(Array.isArray(json) ? json : []);
      } catch (e: any) {
        if (alive) { setWorks([]); setErrWorks(e?.message || "Failed to load"); }
      } finally {
        if (alive) setLoadingWorks(false);
      }
    })();
    return () => { alive = false; };
  }, [endpointWorks]);

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoadingUnis(true);
      setErrUnis(null);
      try {
        const res = await fetch(endpointUnis, { cache: "no-store" });
        const ct = res.headers.get("content-type") || "";
        if (!ct.includes("application/json")) {
          const text = await res.text();
          throw new Error(`API did not return JSON (${res.status}). First bytes: ${text.slice(0,120)}`);
        }
        const json = await res.json();
        if (!res.ok) throw new Error(json?.error || "Failed to load");
        if (alive) setUnis(Array.isArray(json) ? json : []);
      } catch (e: any) {
        if (alive) { setUnis([]); setErrUnis(e?.message || "Failed to load"); }
      } finally {
        if (alive) setLoadingUnis(false);
      }
    })();
    return () => { alive = false; };
  }, [endpointUnis]);

  return (
    <div className="p-6">
      <div className="w-full rounded-2xl border border-slate-200 bg-slate-50 shadow-sm p-6 sm:p-8 dark:bg-slate-900 dark:border-slate-800">
        <div className="h-[3px] w-full rounded-t-2xl mb-5 bg-[linear-gradient(90deg,#DB4437,#F4B400,#0F9D58)]" />
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
              <AlertTriangle className="h-6 w-6 text-rose-600" />
              Retractions — Ethiopia-Affiliated Works
            </h1>
            <p className="text-sm text-muted-foreground">
              Transparency dashboard for retracted papers with Ethiopian institutional affiliations.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              className={`rounded-md px-3 py-1.5 text-sm border ${tab === "works" ? "bg-accent" : ""}`}
              onClick={() => setTab("works")}
            >
              Works
            </button>
            <button
              className={`rounded-md px-3 py-1.5 text-sm border ${tab === "universities" ? "bg-accent" : ""}`}
              onClick={() => setTab("universities")}
            >
              Universities
            </button>
          </div>
        </div>

        {tab === "works" ? (
          <>
            <div className="mb-3 flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Order by</span>
              <ToggleGroup type="single" value={order} onValueChange={(v) => v && setOrder(v as OrderOpt)}>
                <ToggleGroupItem value="recent" className="px-3">Recent</ToggleGroupItem>
                <ToggleGroupItem value="cited" className="px-3">Citations</ToggleGroupItem>
                <ToggleGroupItem value="title" className="px-3">Title</ToggleGroupItem>
              </ToggleGroup>

              <TooltipProvider delayDuration={150}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button aria-label="Methodology" className="text-muted-foreground hover:text-foreground ml-1">
                      <HelpCircle className="h-4 w-4" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="max-w-md text-xs leading-snug">
                    Includes works marked as retracted in OpenAlex/Crossref where at least one author affiliation is Ethiopian.
                    “Recent” uses retraction date (fallback: publication date). Non-fractional counting.
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>

            {errWorks && <div className="mb-3 text-sm text-destructive">{errWorks}</div>}

            {loadingWorks ? (
              <div className="space-y-3">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="flex items-center justify-between rounded-lg bg-white/50 p-3 dark:bg-white/5">
                    <Skeleton className="h-4 w-10" />
                    <div className="flex-1 px-3 space-y-2">
                      <Skeleton className="h-4 w-2/3" />
                      <Skeleton className="h-3 w-1/3" />
                    </div>
                    <Skeleton className="h-4 w-24" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-xl overflow-hidden border">
                <table className="w-full text-sm">
                  <thead className="bg-slate-100/70 dark:bg-slate-800/50">
                    <tr>
                      <th className="px-3 py-2 text-left w-10">#</th>
                      <th className="px-3 py-2 text-left">Title & details</th>
                      <th className="px-3 py-2 text-left w-32">Retraction</th>
                      <th className="px-3 py-2 text-right w-24">Cites</th>
                      <th className="px-3 py-2 text-right w-36">Link</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(works ?? []).map((r, idx) => {
                      const reasons = Array.isArray(r.retraction_reasons) ? r.retraction_reasons : [];
                      const readUrl = r.read_url ?? (r.doi ? `https://doi.org/${r.doi}` : r.work_id);
                      return (
                        <tr key={r.work_id} className="odd:bg-white/70 even:bg-white/40 dark:odd:bg-white/5 dark:even:bg-white/10 align-top">
                          <td className="px-3 py-2 text-muted-foreground tabular-nums">#{idx + 1}</td>
                          <td className="px-3 py-2">
                            <div className="font-medium leading-snug">{r.title || "—"}</div>
                            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                              <span className="inline-flex items-center gap-1">
                                <User2 className="h-3.5 w-3.5" />
                                {(r.authors ?? []).slice(0, 3).join(", ")}
                                {(r.authors && r.authors.length > 3) ? ` +${r.authors.length - 3}` : ""}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <Landmark className="h-3.5 w-3.5" />
                                {(r.et_institutions ?? []).slice(0, 3).join(", ")}
                                {(r.et_institutions && r.et_institutions.length > 3) ? ` +${r.et_institutions.length - 3}` : ""}
                              </span>
                              <span>Pub: {r.pub_date ?? "—"}</span>
                            </div>
                            {reasons.length > 0 && (
                              <div className="mt-2 flex flex-wrap gap-2">
                                {reasons.map((reason, i) => (
                                  <ReasonBadge key={i} text={reason} />
                                ))}
                              </div>
                            )}
                          </td>
                          <td className="px-3 py-2">
                            <div className="text-rose-700 dark:text-rose-300 font-medium">{r.retraction_date ?? "—"}</div>
                          </td>
                          <td className="px-3 py-2 text-right tabular-nums">
                            {typeof r.cited_by_count === "number" ? nf.format(r.cited_by_count) : "—"}
                          </td>
                          <td className="px-3 py-2 text-right">
                            <a
                              href={readUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 rounded-md border px-2.5 py-1.5 text-xs hover:bg-accent"
                            >
                              <BookOpen className="h-4 w-4" />
                              Read
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </>
        ) : (
          <>
            {errUnis && <div className="mb-3 text-sm text-destructive">{errUnis}</div>}

            {loadingUnis ? (
              <div className="space-y-3">
                {Array.from({ length: 10 }).map((_, i) => (
                  <div key={i} className="flex items-center justify-between rounded-lg bg-white/50 p-3 dark:bg-white/5">
                    <Skeleton className="h-4 w-10" />
                    <div className="flex-1 px-3"><Skeleton className="h-4 w-56" /></div>
                    <Skeleton className="h-4 w-24" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-xl overflow-hidden border">
                <div className="px-4 py-3 flex items-center gap-2 bg-slate-100/70 dark:bg-slate-800/50">
                  <Library className="h-5 w-5" />
                  <h2 className="font-semibold">Universities with Retracted Papers (Top 100)</h2>
                  <TooltipProvider delayDuration={150}>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button aria-label="Methodology" className="text-muted-foreground hover:text-foreground">
                          <HelpCircle className="h-4 w-4" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent side="top" className="max-w-sm text-xs leading-snug">
                        Counts of distinct retracted works attributed to each Ethiopian institution (non-fractional).
                        A paper with multiple ET institutions counts +1 for each listed institution.
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>

                <table className="w-full text-sm">
                  <thead className="bg-slate-50 dark:bg-slate-900/40">
                    <tr>
                      <th className="px-3 py-2 text-left w-14">#</th>
                      <th className="px-3 py-2 text-left">Institution</th>
                      <th className="px-3 py-2 text-right">Retracted papers</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(unis ?? []).map((r, idx) => (
                      <tr key={r.et_inst_id} className="odd:bg-white/70 even:bg-white/40 dark:odd:bg-white/5 dark:even:bg-white/10">
                        <td className="px-3 py-2 text-muted-foreground tabular-nums">#{idx + 1}</td>
                        <td className="px-3 py-2">{r.et_inst_name}</td>
                        <td className="px-3 py-2 text-right tabular-nums">{nf.format(r.n_retracted_works)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
