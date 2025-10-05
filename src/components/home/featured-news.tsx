// src/components/home/featured-news.tsx
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import {
  HelpCircle,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  UserCircle2,
  University as UniversityIcon,
  FlaskConical,
  Share2,
  Mail,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ArticleShareDialog } from "@/components/home/article-share-dialog";

/* ----------------------------- Types & constants -------------------------- */

type Story = {
  work_id: string;
  title: string | null;
  headline: string;
  dek: string | null;
  summary: string;
  pub_date: string;
  discipline: string;
  author_name: string | null;
  institution_name: string | null;
  read_url: string;
  journal_name?: string | null;
  host_venue_name?: string | null;
  host_venue?: { display_name?: string | null } | null;
};

const AUTO_SEC = 22;
const PUBLIC_SUPABASE = "https://safksvtpdnwvludqycnm.supabase.co";
const TITLE = "This Week's Ethiopian Research Stories";

const discColor: Record<string, string> = {
  Medicine: "bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-200",
  Agriculture: "bg-lime-100 text-lime-800 dark:bg-lime-900/40 dark:text-lime-200",
  Engineering: "bg-cyan-100 text-cyan-800 dark:bg-cyan-900/40 dark:text-cyan-200",
  "Computer Science": "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-200",
  "Physical Sciences": "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200",
  Environment: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200",
  "Business & Econ": "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-200",
  "Social Sciences": "bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-200",
  "Arts & Humanities": "bg-fuchsia-100 text-fuchsia-800 dark:bg-fuchsia-900/40 dark:text-fuchsia-200",
  General: "bg-slate-200 text-slate-900 dark:bg-slate-700 dark:text-white",
};

/* --------------------------------- Helpers -------------------------------- */

function clean(s?: string | null) {
  if (!s) return "";
  return s.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function paletteKeyFromDiscipline(token?: string | null) {
  const d = (token || "").toLowerCase();
  if (/(medicine|public health|nursing|epidemiology)/.test(d)) return "Medicine";
  if (/(agricultur|crop|veterinary|food)/.test(d)) return "Agriculture";
  if (/(engineering|materials|mechanical|electrical)/.test(d)) return "Engineering";
  if (/(computer|informatics|ai|software|data)/.test(d)) return "Computer Science";
  if (/(physics|chemistry|math|statistics)/.test(d)) return "Physical Sciences";
  if (/(environment|ecology|earth|geology|climate)/.test(d)) return "Environment";
  if (/(business|economics|management|finance|marketing)/.test(d)) return "Business & Econ";
  if (/(education|psychology|sociology|social science)/.test(d)) return "Social Sciences";
  if (/(history|philosophy|linguistics|arts|literature|humanities)/.test(d)) return "Arts & Humanities";
  return "General";
}

function splitDisciplines(full?: string | null): string[] {
  const raw = clean(full);
  if (!raw) return [];
  return raw.split("/").map((t) => t.trim()).filter(Boolean);
}

function filenameFromWorkId(workId: string) {
  return workId.replace(/[^a-zA-Z0-9.]/g, "");
}

function publicCoverCandidates(workId: string) {
  const base = filenameFromWorkId(workId);
  const root = `${PUBLIC_SUPABASE}/storage/v1/object/public/covers`;
  return [`${root}/${base}.png`, `${root}/${base}.jpg`];
}

/** ✅ Fixed preloader to avoid Next.js Image constructor bug */
function preloadFirstAvailable(
  urls: string[],
  onSuccess: (u: string) => void,
  onFail: () => void
) {
  if (typeof window === "undefined" || typeof document === "undefined") {
    onFail();
    return;
  }

  const tryNext = (i: number) => {
    if (i >= urls.length) return onFail();
    const u = urls[i];

    const img = document.createElement("img");
    (img as any).fetchPriority = "high";
    img.loading = "eager";

    img.onload = () => onSuccess(u);
    img.onerror = () => tryNext(i + 1);
    img.src = u;
  };

  tryNext(0);
}

/* ----------------------------- Component ---------------------------------- */

export default function FeaturedNews({ refreshKey }: { refreshKey?: number }) {
  const [current, setCurrent] = useState<Story | null>(null);
  const [currentImg, setCurrentImg] = useState<string>("/cover-fallback.jpg");

  const [page, setPage] = useState(1);
  const [loadedOnce, setLoadedOnce] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hovering, setHovering] = useState(false);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [shareDialogOpen, setShareDialogOpen] = useState(false);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const dateFmt = new Intl.DateTimeFormat(undefined, { year: "numeric", month: "short", day: "numeric" });

  const apiUrl = useMemo(() => {
    const q = new URLSearchParams({ 
      page: String(page), 
      per: "1",
      _t: String(Date.now())
    });
    return `/api/stories/featured?${q.toString()}`;
  }, [page, refreshKey]);

  // double-buffered image system
  const [showA, setShowA] = useState(true);
  const [imgA, setImgA] = useState<string>("/cover-fallback.jpg");
  const [imgB, setImgB] = useState<string>("/cover-fallback.jpg");

  function commitSwap(newImgUrl: string, newStory: Story) {
    if (showA) {
      setImgB(newImgUrl);
      requestAnimationFrame(() => setShowA(false));
    } else {
      setImgA(newImgUrl);
      requestAnimationFrame(() => setShowA(true));
    }
    setCurrent(newStory);
    setCurrentImg(newImgUrl);
    setLoadedOnce(true);
  }

  useEffect(() => {
    let alive = true;
    (async () => {
      setError(null);
      try {
        const res = await fetch(apiUrl, { cache: "no-store" });
        const json = await res.json();
        const s: Story | undefined = Array.isArray(json?.items) ? json.items[0] : undefined;
        if (!alive) return;
        if (!s) { setPage(1); return; }
        const candidates = publicCoverCandidates(s.work_id);
        preloadFirstAvailable(
          candidates,
          (url) => alive && commitSwap(url, s),
          () => alive && commitSwap("/cover-fallback.jpg", s)
        );
      } catch (e: any) {
        if (!alive) return;
        setError(e?.message || "Failed to load");
      }
    })();
    return () => { alive = false; };
  }, [apiUrl, refreshKey]);

  useEffect(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (hovering) return;
    timerRef.current = setInterval(() => {
      setDirection(1);
      setPage((p) => p + 1);
    }, AUTO_SEC * 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [hovering]);

  const onPrev = () => { setDirection(-1); setPage((p) => Math.max(1, p - 1)); };
  const onNext = () => { setDirection(1); setPage((p) => p + 1); };

  const variants = {
    enter: (dir: 1 | -1) => ({ x: dir > 0 ? 40 : -40, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (dir: 1 | -1) => ({ x: dir > 0 ? -40 : 40, opacity: 0 }),
  };

  return (
    <div
      className="relative w-full rounded-2xl border border-slate-200 bg-slate-50 shadow-sm p-6 sm:p-8 dark:bg-slate-900 dark:border-slate-800"
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
    >
      {/* Accent */}
      <div className="h-[3px] w-full rounded-t-2xl mb-5 bg-[linear-gradient(90deg,#0F9D58,#F4B400,#DB4437)]" />

      {/* Header */}
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-200">
            {TITLE}
          </h2>
          <TooltipProvider delayDuration={150}>
            <Tooltip>
              <TooltipTrigger asChild>
                <button aria-label="How we pick these" className="text-muted-foreground hover:text-foreground">
                  <HelpCircle className="h-5 w-5" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="top" className="max-w-sm text-xs leading-snug">
                Curated weekly (one per discipline). Headlines and summaries are simplified for a general audience; details link to the original paper.
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </div>

      {error && <div className="mb-3 text-sm text-destructive">{error}</div>}

      {/* Carousel - ✅ FIXED: Added padding to prevent overlap */}
      <div className="relative min-h-[440px] px-4 sm:px-14">
        <button
          onClick={onPrev}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-[120] bg-white/95 dark:bg-slate-800/95 rounded-full p-2.5 shadow-lg border border-slate-200 dark:border-slate-700 hover:scale-110 transition-transform backdrop-blur-sm"
          aria-label="Previous story"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          onClick={onNext}
          className="absolute right-0 top-1/2 -translate-y-1/2 z-[120] bg-white/95 dark:bg-slate-800/95 rounded-full p-2.5 shadow-lg border border-slate-200 dark:border-slate-700 hover:scale-110 transition-transform backdrop-blur-sm"
          aria-label="Next story"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        {!loadedOnce ? (
          <div className="rounded-xl bg-white/60 p-4 dark:bg-white/5">
            <Skeleton className="h-52 w-full rounded-lg mb-4" />
            <Skeleton className="h-8 w-3/4 mb-2" />
            <Skeleton className="h-4 w-1/2 mb-1" />
            <Skeleton className="h-4 w-full" />
          </div>
        ) : (
          <AnimatePresence custom={direction} mode="popLayout">
            {current && (
              <motion.div
                key={current.work_id + ":" + currentImg}
                custom={direction}
                variants={variants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ type: "spring", stiffness: 220, damping: 28, opacity: { duration: 0.35 } }}
              >
                <div className="relative rounded-xl overflow-hidden aspect-video bg-slate-100 dark:bg-slate-800">
                  <img
                    src={imgA}
                    alt={clean(current.title) || clean(current.headline)}
                    className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${showA ? "opacity-100" : "opacity-0"}`}
                    draggable={false}
                  />
                  <img
                    src={imgB}
                    alt=""
                    className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${showA ? "opacity-0" : "opacity-100"}`}
                    draggable={false}
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
                  
                  {/* ✅ FIXED: Added horizontal padding to keep content away from buttons */}
                  <div className="absolute bottom-0 left-0 w-full p-6 sm:px-16 sm:py-10 text-white z-10">
                    <MetaRow item={current} dateFmt={dateFmt} />

                    <h3 className="text-3xl sm:text-4xl font-extrabold leading-snug mb-2 drop-shadow-lg">
                      {clean(current.headline)}
                    </h3>

                    {current.dek && (
                      <p className="text-base sm:text-lg text-slate-100/90 mb-3 max-w-3xl">
                        {clean(current.dek)}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-4 text-sm sm:text-base">
                        {current.author_name && (
                          <span className="inline-flex items-center gap-1.5 font-medium text-white/90">
                            <UserCircle2 className="h-4 w-4" />
                            {clean(current.author_name)}
                          </span>
                        )}
                        {current.institution_name && (
                          <span className="inline-flex items-center gap-1.5 text-white/80">
                            <UniversityIcon className="h-4 w-4" />
                            {clean(current.institution_name)}
                          </span>
                        )}
                      </div>

                      {(() => {
                        const j =
                          clean(current.journal_name) ||
                          clean((current as any).host_venue_name) ||
                          clean((current as any).host_venue?.display_name) ||
                          "";
                        return j ? (
                          <span
                            className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-xs sm:text-sm backdrop-blur-sm border border-white/20"
                            title={j}
                          >
                            <BookOpen className="h-4 w-4 shrink-0" />
                            <span className="font-medium truncate">{j}</span>
                          </span>
                        ) : null;
                      })()}
                    </div>

                    <div className="mt-4 flex flex-wrap gap-3">
                      <button
                        onClick={() => setModalOpen(true)}
                        className="inline-flex items-center gap-2 rounded-full bg-white/90 text-slate-900 font-semibold px-4 py-2 text-sm sm:text-base hover:bg-white transition"
                        aria-label="Read the science brief"
                      >
                        <FlaskConical className="h-4 w-4" />
                        Read the brief
                      </button>
                      
                      <button
                        onClick={() => setShareDialogOpen(true)}
                        className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-emerald-600 to-blue-600 text-white font-semibold px-4 py-2 text-sm sm:text-base hover:from-emerald-700 hover:to-blue-700 transition shadow-lg hover:shadow-xl transform hover:scale-105"
                        aria-label="Share this story"
                      >
                        <Share2 className="h-4 w-4" />
                        Share Story
                      </button>
                      
                      <button
                        onClick={() => {
                          const subscribeSection = document.getElementById('weekly-subscribe');
                          subscribeSection?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        }}
                        className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold px-4 py-2 text-sm sm:text-base hover:from-purple-700 hover:to-pink-700 transition shadow-lg hover:shadow-xl transform hover:scale-105"
                        aria-label="Subscribe to weekly stories"
                      >
                        <Mail className="h-4 w-4" />
                        Subscribe
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>

      {/* ✅ Survey Ad #1: Lottery Prize */}
      <div className="mt-6 relative overflow-hidden rounded-xl border-2 border-emerald-200 dark:border-emerald-800 bg-gradient-to-br from-emerald-50 via-white to-blue-50 dark:from-emerald-950 dark:via-slate-900 dark:to-blue-950 shadow-lg hover:shadow-2xl transition-shadow">
        {/* Advertisement Label */}
        <div className="absolute top-2 right-2 z-10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900/90 dark:bg-white/95 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white dark:text-slate-900 backdrop-blur-sm border border-white/20">
            <span className="inline-block h-1 w-1 rounded-full bg-yellow-400 animate-pulse" />
            Advertisement
          </span>
        </div>

        <div className="flex flex-col md:flex-row items-center gap-4 p-4 sm:p-5">
          {/* Left: Image */}
          <div className="relative w-full md:w-1/3 lg:w-1/4 shrink-0">
            <div className="relative aspect-[3/4] rounded-lg overflow-hidden shadow-xl ring-2 ring-emerald-200 dark:ring-emerald-800">
              <img
                src="https://slelguoygbfzlpylpxfs.supabase.co/storage/v1/object/public/document-uploads/Epost-1759532902453.JPG"
                alt="Survey participant"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-emerald-900/30 to-transparent" />
            </div>
          </div>

          {/* Right: Content */}
          <div className="flex-1 text-center md:text-left">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-yellow-100 to-amber-100 dark:from-yellow-900/40 dark:to-amber-900/40 px-3 py-1 text-[10px] font-bold text-amber-800 dark:text-amber-200 mb-2 border border-amber-300 dark:border-amber-700">
              <span className="inline-block h-1 w-1 rounded-full bg-amber-500 animate-pulse" />
              Limited to 100 Participants
            </div>
            
            <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-slate-100 mb-2 leading-tight">
              Win <span className="text-emerald-600 dark:text-emerald-400">2,000 ETB</span> 
            </h3>
            
            <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 mb-3 leading-relaxed">
              Take part in our research survey and enter a lottery to <strong className="text-emerald-700 dark:text-emerald-400">win 2,000 ETB!</strong> 
              {" "}Only 100 participants will be selected. Share your insights and get a chance to win.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center md:justify-start gap-2 mb-2">
              <a
                href="https://test-web.dasesa.co/survey/respond/external/sHLn2XsY90J3rIYB2g92"
                target="_blank"
                rel="noopener noreferrer sponsored"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-emerald-600 to-emerald-700 text-white font-bold hover:from-emerald-700 hover:to-emerald-800 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all text-sm"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                </svg>
                Enter Lottery Survey
              </a>
              
              <span className="text-xs text-slate-600 dark:text-slate-400 font-medium inline-flex items-center gap-1.5">
                <svg className="h-4 w-4 text-emerald-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <strong className="text-emerald-600 dark:text-emerald-400">Quick & Easy</strong>
              </span>
            </div>

            <p className="text-[11px] text-slate-500 dark:text-slate-500">
              Winner announced after 100 responses • Completely anonymous • Takes 3-5 minutes
            </p>
          </div>
        </div>
      </div>

      {/* ✅ NEW: Fancy link to Insights page */}
      <div className="mt-6 relative overflow-hidden rounded-xl border-2 border-indigo-200 dark:border-indigo-800 bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 dark:from-indigo-950 dark:via-purple-950 dark:to-pink-950 shadow-md hover:shadow-xl transition-all group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-indigo-400/20 to-purple-400/20 rounded-full blur-3xl transform translate-x-32 -translate-y-32" />
        
        <Link href="/insights" className="relative flex items-center justify-between p-5 sm:p-6">
          <div className="flex items-center gap-4">
            <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <div>
              <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                Read All Featured Stories
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                Explore this week's complete research highlights in one place
              </p>
            </div>
          </div>
          <div className="flex-shrink-0">
            <div className="w-10 h-10 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center shadow-md group-hover:bg-indigo-600 dark:group-hover:bg-indigo-600 group-hover:scale-110 transition-all">
              <ChevronRight className="w-5 h-5 text-indigo-600 dark:text-indigo-400 group-hover:text-white group-hover:translate-x-0.5 transition-all" />
            </div>
          </div>
        </Link>
      </div>

      {/* Modal for briefs */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold">
              {clean(current?.headline)}
            </DialogTitle>
          </DialogHeader>

          {current && (
            <div className="mt-3 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
                <div className="flex flex-wrap items-center gap-3">
                  {current.author_name && (
                    <span className="inline-flex items-center gap-1.5">
                      <UserCircle2 className="h-4 w-4" />
                      {clean(current.author_name)}
                    </span>
                  )}
                  {current.institution_name && (
                    <span className="inline-flex items-center gap-1.5">
                      <UniversityIcon className="h-4 w-4" />
                      {clean(current.institution_name)}
                    </span>
                  )}
                </div>

                {(() => {
                  const j =
                    clean(current.journal_name) ||
                    clean((current as any).host_venue_name) ||
                    clean((current as any).host_venue?.display_name) ||
                    "";
                  return j ? (
                    <span className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-xs sm:text-sm">
                      <BookOpen className="h-4 w-4 shrink-0" />
                      <span className="font-medium truncate">{j}</span>
                    </span>
                  ) : null;
                })()}
              </div>

              <div className="prose prose-sm dark:prose-invert max-w-none">
                <p className="text-base leading-relaxed">{clean(current.summary)}</p>
              </div>

              {current.read_url && (
                <div className="pt-4 border-t">
                  <a
                    href={current.read_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-medium text-emerald-600 hover:text-emerald-700 dark:text-emerald-400"
                  >
                    Read the full paper →
                  </a>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Share Dialog */}
      {current && (
        <ArticleShareDialog
          isOpen={shareDialogOpen}
          onClose={() => setShareDialogOpen(false)}
          story={current}
          coverImageUrl={currentImg}
        />
      )}
    </div>
  );
}

// Helper component for metadata row
function MetaRow({ item, dateFmt }: { item: Story; dateFmt: Intl.DateTimeFormat }) {
  const disciplines = splitDisciplines(item.discipline);
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm mb-3">
      {disciplines.map((d) => {
        const key = paletteKeyFromDiscipline(d);
        return (
          <span
            key={d}
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold ${discColor[key] || discColor.General}`}
          >
            {d}
          </span>
        );
      })}
      {item.pub_date && (
        <span className="text-white/80 font-medium">
          {dateFmt.format(new Date(item.pub_date))}
        </span>
      )}
    </div>
  );
}