"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Skeleton } from "@/components/ui/skeleton";
import { HelpCircle, FileText } from "lucide-react";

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

export default function ArticlesRankingsPage() {
  const [rows, setRows] = useState<ArticleRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [win, setWin] = useState<WindowOpt>("all");

  const query = useMemo(() => {
    const params = new URLSearchParams({ limit: "100", window: win });
    return `/api/collab/pairs?${params.toString()}`;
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

  const title = 
    win === "all" ? "100 Most Cited Articles by Ethiopian-Affiliated Authors — All-time" :
    win === "12m" ? "100 Most Cited Articles by Ethiopian-Affiliated Authors — Last 12 Months" :
    "100 Most Cited Articles by Ethiopian-Affiliated Authors — Last 30 Days";

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-slate-50/30 to-white dark:from-slate-950 dark:via-slate-900/50 dark:to-slate-950">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10">
        <div className="mb-8 rounded-2xl border-2 border-purple-200 dark:border-purple-800 bg-gradient-to-br from-purple-50 via-white to-pink-50 dark:from-purple-950 dark:via-slate-900 dark:to-pink-950 shadow-lg p-6 sm:p-8">
          <div className="h-[3px] w-full rounded-t-2xl mb-5 bg-gradient-to-r from-purple-500 via-pink-500 to-rose-500" />
          
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <FileText className="h-8 w-8 text-purple-600 dark:text-purple-400" />
                <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-slate-100">
                  Top 100 Most Cited Articles
                </h1>
                <TooltipProvider delayDuration={150}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button aria-label="Methodology" className="text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200">
                        <HelpCircle className="h-5 w-5" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="top" className="max-w-sm text-xs leading-snug">
                      Articles are ranked by <strong>total citation count</strong> and must have at least one author
                      affiliated with an Ethiopian institution. Based on OpenAlex data (2015 → today). Updated weekly.
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
                Influential Ethiopian-affiliated research works by citation count
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                Based on OpenAlex data (2015 → today). Updated weekly.{" "}
                <Link href="/methodology" className="underline underline-offset-4 font-medium text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300">
                  Methodology
                </Link>
              </p>
            </div>

            {/* Window Toggle */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Window</span>
              <ToggleGroup type="single" value={win} onValueChange={(v) => v && setWin(v as WindowOpt)} className="bg-white dark:bg-slate-800 rounded-lg shadow-sm">
                <ToggleGroupItem 
                  value="all"
                  className="px-4 data-[state=on]:bg-purple-600 data-[state=on]:text-white"
                >
                  All-time
                </ToggleGroupItem>
                <ToggleGroupItem 
                  value="12m"
                  className="px-4 data-[state=on]:bg-purple-600 data-[state=on]:text-white"
                >
                  Last 12m
                </ToggleGroupItem>
                <ToggleGroupItem 
                  value="30d"
                  className="px-4 data-[state=on]:bg-purple-600 data-[state=on]:text-white"
                >
                  Last 30d
                </ToggleGroupItem>
              </ToggleGroup>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border-2 border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/30 p-4 text-sm text-red-700 dark:text-red-300">
            {error}
          </div>
        )}

        <div className="overflow-x-auto rounded-2xl border-2 border-slate-200 dark:border-slate-700 shadow-lg bg-white dark:bg-slate-900">
          <table className="min-w-full text-sm">
            <thead className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950/50 dark:to-pink-950/50">
              <tr className="border-b-2 border-purple-200 dark:border-purple-800">
                <th className="px-4 py-3 text-left font-bold">#</th>
                <th className="px-4 py-3 text-left font-bold">Title</th>
                <th className="px-4 py-3 text-left font-bold">First Author</th>
                <th className="px-4 py-3 text-left font-bold">Institution</th>
                <th className="px-4 py-3 text-right font-bold">Citations</th>
                <th className="px-4 py-3 text-right font-bold">Year</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 12 }).map((_, i) => (
                  <tr key={i} className="border-t border-slate-100 dark:border-slate-800">
                    <td className="px-4 py-3"><Skeleton className="h-4 w-8" /></td>
                    <td className="px-4 py-3"><Skeleton className="h-4 w-96" /></td>
                    <td className="px-4 py-3"><Skeleton className="h-4 w-32" /></td>
                    <td className="px-4 py-3"><Skeleton className="h-4 w-48" /></td>
                    <td className="px-4 py-3 text-right"><Skeleton className="h-4 w-16 ml-auto" /></td>
                    <td className="px-4 py-3 text-right"><Skeleton className="h-4 w-12 ml-auto" /></td>
                  </tr>
                ))
              ) : (
                (rows || []).map((article, idx) => (
                  <tr key={article.work_id} className="border-t border-slate-100 dark:border-slate-800 hover:bg-purple-50/50 dark:hover:bg-purple-950/20 transition">
                    <td className="px-4 py-3 text-slate-500 dark:text-slate-400 tabular-nums font-semibold">#{idx + 1}</td>
                    <td className="px-4 py-3">
                      <Link
                        href={`https://openalex.org/${article.work_id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium underline underline-offset-4 text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300"
                      >
                        {article.title}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{article.first_author_name}</td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{article.institution_name}</td>
                    <td className="px-4 py-3 text-right tabular-nums font-bold text-purple-600 dark:text-purple-400">
                      {numberFmt.format(article.cited_by_count)}
                    </td>
                    <td className="px-4 py-3 text-right text-slate-600 dark:text-slate-300">{article.pub_year}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <p className="mt-4 text-xs text-slate-600 dark:text-slate-400">
          All articles include at least one author with an Ethiopian institutional affiliation.
          Citation counts and rankings are based on OpenAlex data and updated weekly.
        </p>
      </div>
    </div>
  );
}