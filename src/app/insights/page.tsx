// src/app/insights/page.tsx
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import {
  HelpCircle,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Clock,
  Library,
  Sparkles,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

/* ----------------------------- Types ----------------------------- */

type Story = {
  work_id: string;
  title: string | null;
  headline: string;
  dek: string | null;
  summary: string;
  pub_date: string; // ISO
  discipline: string;
  author_name: string | null;
  institution_name: string | null;
  read_url: string;
  journal_name?: string | null;
  host_venue_name?: string | null;
  host_venue?: { display_name?: string | null } | null;
};

/* --------------------------- Constants --------------------------- */

const PAGE_SIZE = 9;
const PUBLIC_SUPABASE = "https://safksvtpdnwvludqycnm.supabase.co";
const dateFmt = new Intl.DateTimeFormat(undefined, {
  year: "numeric",
  month: "short",
  day: "numeric",
});

/* ---------------------------- Helpers ---------------------------- */

function clean(s?: string | null) {
  if (!s) return "";
  return s.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}
function fileBaseFromWorkId(workId: string) {
  return workId.replace(/[^a-zA-Z0-9.]/g, "");
}
function coverCandidates(workId: string) {
  const f = fileBaseFromWorkId(workId);
  const root = `${PUBLIC_SUPABASE}/storage/v1/object/public/covers`;
  return [`${root}/${f}.png`, `${root}/${f}.jpg`];
}
async function pickFirstAvailable(urls: string[]): Promise<string | null> {
  for (const url of urls) {
    try {
      const r = await fetch(url, { method: "HEAD", cache: "force-cache" });
      if (r.ok) return url;
    } catch {}
  }
  return null;
}

/* ----------------------------- Page ------------------------------ */

export default function InsightsPage() {
  const [page, setPage] = useState(1);
  const [stories, setStories] = useState<Story[]>([]);
  const [covers, setCovers] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState<boolean>(true);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [err, setErr] = useState<string | null>(null);

  // Expand/collapse per card
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const toggleExpand = (id: string) =>
    setExpandedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  // Optional: enable infinite scroll (kept false by default)
  const [infinite, setInfinite] = useState(false);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const apiUrl = useMemo(() => {
    const q = new URLSearchParams({
      page: String(page),
      per: String(PAGE_SIZE),
    });
    return `/api/stories/featured?${q.toString()}`;
  }, [page]);

  /* ------------------------ Load stories ------------------------ */
  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      setErr(null);
      try {
        const res = await fetch(apiUrl, { cache: "no-store" });
        if (!res.ok) throw new Error(`Failed to load page ${page}`);
        const json = await res.json();
        const items: Story[] = Array.isArray(json?.items)
          ? json.items
          : Array.isArray(json)
          ? json
          : [];

        if (!alive) return;

        setHasMore(items.length === PAGE_SIZE);

        // Pre-pick cover URLs
        const map: Record<string, string> = {};
        await Promise.all(
          items.map(async (s) => {
            const chosen = await pickFirstAvailable(coverCandidates(s.work_id));
            map[s.work_id] = chosen || "/cover-fallback.jpg";
          })
        );

        setStories((prev) => (page === 1 ? items : [...prev, ...items]));
        setCovers((prev) => ({ ...prev, ...map }));
      } catch (e: any) {
        if (alive) setErr(e?.message || "Failed to load stories");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [apiUrl, page]);

  /* ------------------- Keyboard navigation ---------------------- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" && hasMore && !loading) setPage((p) => p + 1);
      if (e.key === "ArrowLeft" && page > 1 && !loading) setPage((p) => p - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [page, hasMore, loading]);

  /* ------------------- Infinite scroll (optional) ---------------- */
  useEffect(() => {
    if (!infinite) return;
    const el = sentinelRef.current;
    if (!el) return;

    const obs = new IntersectionObserver(
      (entries) => {
        const first = entries[0];
        if (first.isIntersecting && hasMore && !loading) {
          setPage((p) => p + 1);
        }
      },
      { rootMargin: "1200px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [infinite, hasMore, loading]);

  const onNext = () => {
    if (!loading && hasMore) setPage((p) => p + 1);
  };
  const onPrev = () => {
    if (!loading && page > 1) {
      setPage((p) => p - 1);
      setHasMore(true);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-slate-50/30 to-white dark:from-slate-950 dark:via-slate-900/50 dark:to-slate-950">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10">
        {/* Enhanced Header */}
        <div className="mb-8 rounded-2xl border-2 border-indigo-200 dark:border-indigo-800 bg-gradient-to-br from-indigo-50 via-white to-purple-50 dark:from-indigo-950 dark:via-slate-900 dark:to-purple-950 shadow-lg p-6 sm:p-8">
          <div className="h-[3px] w-full rounded-t-2xl mb-5 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />
          
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Sparkles className="h-8 w-8 text-indigo-600 dark:text-indigo-400" />
                <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-slate-100">
                  Research Insights
                </h1>
                <TooltipProvider delayDuration={150}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button aria-label="How we pick these" className="text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200">
                        <HelpCircle className="h-5 w-5" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="top" className="max-w-sm text-xs leading-snug">
                      Curated weekly (one per discipline where possible). Summaries are written
                      for a general audience; "Read paper" links to the original record.
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mb-2">
                Weekly science stories from Ethiopian research — summarized for a broad audience
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                One standout paper per discipline • Updated weekly
              </p>
            </div>

            {/* Controls */}
            <div className="flex flex-col sm:items-end gap-3">
              <label className="text-xs text-slate-600 dark:text-slate-300 inline-flex items-center gap-2 font-medium">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded"
                  checked={infinite}
                  onChange={(e) => setInfinite(e.target.checked)}
                />
                Infinite scroll
              </label>
              <div className="flex items-center gap-2 bg-white dark:bg-slate-800 rounded-lg shadow-sm">
                <Button
                  onClick={onPrev}
                  disabled={loading || page === 1}
                  variant="ghost"
                  size="sm"
                  className="h-9"
                >
                  <ChevronLeft className="h-4 w-4 mr-1" />
                  Prev
                </Button>
                <div className="px-3 py-1.5 text-sm font-medium text-slate-600 dark:text-slate-300">
                  Page {page}
                </div>
                <Button
                  onClick={onNext}
                  disabled={loading || !hasMore}
                  variant="ghost"
                  size="sm"
                  className="h-9"
                >
                  Next
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Grid / Skeletons */}
        {loading && stories.length === 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: PAGE_SIZE }).map((_, i) => (
              <div key={i} className="rounded-2xl border-2 bg-white/60 p-4 dark:bg-white/5 shadow-lg">
                <Skeleton className="h-44 w-full rounded-lg mb-3" />
                <Skeleton className="h-6 w-3/4 mb-2" />
                <Skeleton className="h-4 w-1/2 mb-1" />
                <Skeleton className="h-4 w-full" />
              </div>
            ))}
          </div>
        ) : stories.length === 0 ? (
          <div className="rounded-2xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-600 dark:text-slate-300 shadow-lg">
            No stories yet. Check back next week!
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            <motion.div
              key={page}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25 }}
              className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
            >
              {stories.map((s) => {
                const expanded = expandedIds.has(s.work_id);
                const headline = clean(s.headline) || clean(s.title);
                const venue =
                  clean(s.journal_name) ||
                  clean((s as any).host_venue_name) ||
                  clean((s as any).host_venue?.display_name) ||
                  "";

                return (
                  <Card key={s.work_id + ":" + s.pub_date} className="group overflow-hidden border-2 shadow-lg hover:shadow-2xl transition-shadow">
                    <CardContent className="p-0">
                      {/* Cover */}
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={covers[s.work_id] || "/cover-fallback.jpg"}
                        alt={headline}
                        className="h-44 w-full object-cover"
                        draggable={false}
                        loading="lazy"
                        decoding="async"
                      />

                      <div className="p-4">
                        {/* Meta + venue */}
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <span className="text-xs font-bold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
                            {clean(s.discipline) || "General"}
                          </span>
                          <span
                            title={venue}
                            className="inline-flex items-center gap-1 rounded-full border-2 border-slate-200 dark:border-slate-700 px-2 py-0.5 text-xs text-slate-700 dark:text-slate-200"
                          >
                            <Library className="h-3.5 w-3.5" />
                            <span className="truncate max-w-[10rem]">{venue || "—"}</span>
                          </span>
                        </div>

                        {/* Headline — fully wrapping */}
                        <h3 className="mb-1 text-lg sm:text-xl font-bold leading-snug whitespace-normal break-words hyphens-auto text-slate-900 dark:text-slate-100">
                          {headline}
                        </h3>

                        {/* Byline */}
                        <p className="mb-2 text-sm text-slate-600 dark:text-slate-300 line-clamp-1">
                          {s.author_name ? clean(s.author_name) : "—"}
                          {s.institution_name ? ` • ${clean(s.institution_name)}` : ""}
                        </p>

                        {/* Summary with Read more toggle */}
                        <motion.div
                          initial={false}
                          animate={{ height: "auto" }}
                          className="text-sm text-slate-700 dark:text-slate-200"
                        >
                          <p className={expanded ? "" : "line-clamp-3"}>
                            {clean(s.dek) || clean(s.summary)}
                          </p>

                          <button
                            type="button"
                            onClick={() => toggleExpand(s.work_id)}
                            aria-expanded={expanded}
                            className="mt-2 text-xs font-bold underline underline-offset-4 text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
                          >
                            {expanded ? "Show less" : "Read more"}
                          </button>
                        </motion.div>

                        {/* Footer */}
                        <div className="mt-3 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" />
                            {dateFmt.format(new Date(s.pub_date))}
                          </span>
                          <a
                            href={s.read_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-bold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
                          >
                            Read paper <BookOpen className="h-3.5 w-3.5" />
                          </a>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}

              {/* Infinite scroll sentinel */}
              {infinite && <div ref={sentinelRef} className="h-1" />}
            </motion.div>
          </AnimatePresence>
        )}

        {err ? <div className="mt-4 rounded-lg border-2 border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/30 p-4 text-sm text-red-700 dark:text-red-300">{err}</div> : null}

        {/* Pager bottom */}
        <div className="mt-8 flex items-center justify-center gap-3">
          <Button
            onClick={onPrev}
            disabled={loading || page === 1}
            variant="outline"
            size="lg"
            className="rounded-full"
          >
            <ChevronLeft className="h-4 w-4 mr-1" />
            Previous
          </Button>
          <Button
            onClick={onNext}
            disabled={loading || !hasMore}
            variant="outline"
            size="lg"
            className="rounded-full"
          >
            Next
            <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        </div>
      </div>
    </div>
  );
}