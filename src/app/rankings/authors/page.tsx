"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { HelpCircle, Trophy, Users } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

type Row = {
  author_id: string;
  display_name: string;
  institution_name?: string | null;
  pubs?: number | null;
  cites?: number | null;
  orcid?: string;
};

export default function RankingsPage({
  searchParams,
}: {
  searchParams?: { window?: string; sort?: string };
}) {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  
  // Get params from URL
  const win = (searchParams?.window as "all" | "24m") || "all";
  const sort = (searchParams?.sort as "cites" | "pubs") || "cites";

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      setErr(null);
      try {
        const url = `/api/authors/top?limit=500&window=${win}&sort=${sort}`;
        const res = await fetch(url, { cache: "no-store" });
        if (!res.ok) throw new Error(await res.text());
        const data = (await res.json()) as Row[];

        if (alive) setRows(Array.isArray(data) ? data : []);
      } catch (e: any) {
        if (alive) setErr(e?.message || "Failed to load");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [win, sort]);

  const tabLink = (window: string, sort: string) => {
    const params = new URLSearchParams();
    params.set("window", window);
    params.set("sort", sort);
    return `/rankings/authors?${params.toString()}`;
  };

  const orcidHref = (orcid?: string) => {
    if (!orcid) return null;
    return `https://orcid.org/${orcid.replace(/^https?:\/\/orcid\.org\//i, "")}`;
  };

  const nf = new Intl.NumberFormat();
  
  const title = "Top 500 Authors Rankings";

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-slate-50/30 to-white dark:from-slate-950 dark:via-slate-900/50 dark:to-slate-950">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10">
        <div className="mb-8 rounded-2xl border-2 border-purple-200 dark:border-purple-800 bg-gradient-to-br from-purple-50 via-white to-pink-50 dark:from-purple-950 dark:via-slate-900 dark:to-pink-950 shadow-lg p-6 sm:p-8">
          <div className="h-[3px] w-full rounded-t-2xl mb-5 bg-gradient-to-r from-purple-500 via-pink-500 to-rose-500" />
          
          <div className="mb-6">
            <div className="flex items-center gap-3 mb-2">
              <Trophy className="h-8 w-8 text-purple-600 dark:text-purple-400" />
              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-slate-100">
                {title}
              </h1>
            </div>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 flex items-center gap-2">
              Rankings are computed from OpenAlex data (2015 → today). Updated weekly.{" "}
              <Link href="/methodology" className="underline underline-offset-4 font-medium text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300">
                Methodology
              </Link>
            </p>
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Window</span>
              <div className="inline-flex rounded-lg border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm overflow-hidden">
                <Link
                  href={tabLink("all", sort)}
                  className={`px-4 py-2 text-sm font-medium transition ${
                    win === "all" ? "bg-purple-600 text-white" : "hover:bg-slate-50 dark:hover:bg-slate-700"
                  }`}
                >
                  All-time
                </Link>
                <Link
                  href={tabLink("24m", sort)}
                  className={`px-4 py-2 text-sm font-medium transition ${
                    win === "24m" ? "bg-purple-600 text-white" : "hover:bg-slate-50 dark:hover:bg-slate-700"
                  }`}
                >
                  Last 24m
                </Link>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Sort by</span>
              <div className="inline-flex rounded-lg border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm overflow-hidden">
                <Link
                  href={tabLink(win, "cites")}
                  className={`px-4 py-2 text-sm font-medium transition ${
                    sort === "cites" ? "bg-purple-600 text-white" : "hover:bg-slate-50 dark:hover:bg-slate-700"
                  }`}
                >
                  Citations
                </Link>
                <Link
                  href={tabLink(win, "pubs")}
                  className={`px-4 py-2 text-sm font-medium transition ${
                    sort === "pubs" ? "bg-purple-600 text-white" : "hover:bg-slate-50 dark:hover:bg-slate-700"
                  }`}
                >
                  Publications
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Error state */}
        {err ? (
          <div className="mb-4 rounded-lg border-2 border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/30 p-4 text-sm text-red-700 dark:text-red-300 shadow-lg">
            {err}
          </div>
        ) : null}

        {/* Table */}
        {loading ? (
          <div className="space-y-2">
            {Array.from({ length: 15 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 rounded-lg bg-white/50 p-3 dark:bg-white/5">
                <Skeleton className="h-4 w-8" />
                <Skeleton className="h-4 w-64" />
                <Skeleton className="h-4 w-32 ml-auto" />
                <Skeleton className="h-4 w-16" />
              </div>
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border-2 border-slate-200 dark:border-slate-700 shadow-lg bg-white dark:bg-slate-900">
            <table className="min-w-full text-sm">
              <thead className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950/50 dark:to-pink-950/50">
                <tr className="border-b-2 border-purple-200 dark:border-purple-800">
                  <th className="px-4 py-3 text-left font-bold">#</th>
                  <th className="px-4 py-3 text-left font-bold flex items-center gap-2">
                    <Users className="h-4 w-4 text-purple-600" />
                    Author
                  </th>
                  <th className="px-4 py-3 text-left font-bold">Institution</th>
                  <th className="px-4 py-3 text-right font-bold">
                    {sort === "cites" ? "Citations" : "Publications"}
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => {
                  const metric = sort === "cites" ? (r.cites ?? 0) : (r.pubs ?? 0);
                  const orcidUrl = orcidHref(r.orcid);
                  const authorPath = `/authors/${(r.author_id || "").split("/").pop() || ""}`;

                  return (
                    <tr key={`${r.author_id}-${i}`} className="border-t border-slate-100 dark:border-slate-800 hover:bg-purple-50/50 dark:hover:bg-purple-950/20 transition">
                      <td className="px-4 py-3 text-slate-500 dark:text-slate-400 tabular-nums font-semibold">#{i + 1}</td>
                      <td className="px-4 py-3">
                        {orcidUrl ? (
                          <a
                            href={orcidUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold underline underline-offset-4 text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300"
                            title="Open ORCID profile"
                          >
                            {r.display_name}
                          </a>
                        ) : (
                          <Link href={authorPath} className="font-semibold underline underline-offset-4 text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300">
                            {r.display_name}
                          </Link>
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                        {r.institution_name || "—"}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums font-bold text-purple-600 dark:text-purple-400">
                        {nf.format(Math.round(metric))}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <p className="mt-4 text-xs text-slate-600 dark:text-slate-400">
          All counts are unique; author credit includes only papers where the author lists an Ethiopian affiliation.
        </p>
      </div>
    </div>
  );
}