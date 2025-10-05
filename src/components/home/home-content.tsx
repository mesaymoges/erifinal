"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import FeaturedNews from "@/components/home/featured-news";
import { MetricsStrip } from "@/components/home/metrics-strip";
import TopAuthorsCard from "@/components/home/top-authors-card";
import TopInstitutions from "@/components/home/top_institutions";
import TopArticles from "@/components/home/top_articles";
import TopJournals from "@/components/home/top-journals";
import TopCountries from "@/components/home/top-countries";
import RetractionsCard from "@/components/home/retractions-card";
import TemplatesSection from "@/components/home/templates-section";

function SectionHeading({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-6">
      <div className="h-[3px] w-16 bg-gradient-to-r from-[var(--eri-emerald)] to-[var(--eri-deep-blue)] rounded-full mb-2" />
      <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">{title}</h2>
      {subtitle ? <p className="text-sm text-muted-foreground mt-1">{subtitle}</p> : null}
    </div>
  );
}

export default function HomeContent() {
  const router = useRouter();
  const pathname = usePathname();
  const [refreshKey, setRefreshKey] = useState(0);
  const [hasMounted, setHasMounted] = useState(false);

  // Track if component has mounted
  useEffect(() => {
    setHasMounted(true);
  }, []);

  // Refresh data when returning to homepage
  useEffect(() => {
    if (pathname === "/" && hasMounted) {
      setRefreshKey(prev => prev + 1);
    }
  }, [pathname, hasMounted]);

  // CRITICAL FIX: Force refresh when page becomes visible (user returns from another tab/page)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden && pathname === "/") {
        console.log('Page visible, refreshing data...');
        setRefreshKey(prev => prev + 1);
      }
    };

    const handleFocus = () => {
      if (pathname === "/") {
        console.log('Window focused, refreshing data...');
        setRefreshKey(prev => prev + 1);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
    };
  }, [pathname]);

  return (
    <>
      {/* Featured News */}
      <section id="featured-news" className="reveal mx-auto max-w-6xl px-4 sm:px-6 pb-8 pt-6 scroll-mt-24">
        <SectionHeading
          title="Stories from Ethiopian Research (This Week)"
          subtitle="One standout paper per discipline — headlines and briefs for everyone."
        />
        <FeaturedNews refreshKey={refreshKey} />
      </section>

      {/* Snapshot (alt bg) */}
      <div className="bg-gradient-to-br from-emerald-50/40 via-blue-50/30 to-slate-50/40 dark:from-emerald-950/20 dark:via-blue-950/20 dark:to-slate-950/20">
        <section id="snapshot" className="reveal mx-auto max-w-6xl px-4 sm:px-6 py-12 scroll-mt-24">
          <SectionHeading title="Ethiopian Research Snapshot" subtitle="All-time totals, refreshed weekly" />
          <MetricsStrip refreshKey={refreshKey} />
        </section>
      </div>

      {/* Top Authors */}
      <section id="top-authors" className="reveal mx-auto max-w-6xl px-4 sm:px-6 py-12 scroll-mt-24">
        <SectionHeading title="Top Authors" subtitle="All-time and recent performance" />
        <TopAuthorsCard refreshKey={refreshKey} />
      </section>

      {/* Top Institutions (alt bg) */}
      <div className="bg-gradient-to-br from-blue-50/40 via-slate-50/30 to-purple-50/40 dark:from-blue-950/20 dark:via-slate-950/20 dark:to-purple-950/20">
        <section id="top-institutions" className="reveal mx-auto max-w-6xl px-4 sm:px-6 py-12 scroll-mt-24">
          <SectionHeading title="Top Institutions" subtitle="Leaders in output and collaboration" />
          <TopInstitutions refreshKey={refreshKey} />
        </section>
      </div>

      {/* Top Articles */}
      <section id="top-articles" className="reveal mx-auto max-w-6xl px-4 sm:px-6 py-12 scroll-mt-24">
        <SectionHeading title="Top Cited Articles" subtitle="Most influential Ethiopia-affiliated works" />
        <TopArticles refreshKey={refreshKey} />
      </section>

      {/* Top Journals (alt bg) */}
      <div className="bg-gradient-to-br from-purple-50/40 via-pink-50/30 to-slate-50/40 dark:from-purple-950/20 dark:via-pink-950/20 dark:to-slate-950/20">
        <section id="top-journals" className="reveal mx-auto max-w-6xl px-4 sm:px-6 py-12 scroll-mt-24">
          <SectionHeading title="Top Journals" subtitle="Where Ethiopian research is published" />
          <TopJournals refreshKey={refreshKey} />
        </section>
      </div>

      {/* ✅ Data Marketplace Ad #1: Monetize Your Data */}
      <section className="reveal mx-auto max-w-6xl px-4 sm:px-6 py-8">
        <div className="relative overflow-hidden rounded-xl border-2 border-amber-200 dark:border-amber-800 bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 dark:from-amber-950 dark:via-orange-950 dark:to-yellow-950 shadow-lg hover:shadow-2xl transition-shadow">
          {/* Advertisement Label */}
          <div className="absolute top-2 right-2 z-10">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900/90 dark:bg-white/95 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white dark:text-slate-900 backdrop-blur-sm border border-white/20">
              <span className="inline-block h-1 w-1 rounded-full bg-amber-400 animate-pulse" />
              Advertisement
            </span>
          </div>

          <div className="flex flex-col md:flex-row items-center gap-4 p-4 sm:p-5">
            {/* Left: Image */}
            <div className="relative w-full md:w-1/3 lg:w-1/4 shrink-0">
              <div className="relative aspect-[4/3] rounded-lg overflow-hidden shadow-xl ring-2 ring-amber-200 dark:ring-amber-800">
                <img
                  src="https://slelguoygbfzlpylpxfs.supabase.co/storage/v1/object/public/document-uploads/hasabdasesa-1759533582156.JPG"
                  alt="Data marketplace user"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-amber-900/20 to-transparent" />
              </div>
            </div>

            {/* Right: Content */}
            <div className="flex-1 text-center md:text-left">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-emerald-100 to-green-100 dark:from-emerald-900/40 dark:to-green-900/40 px-3 py-1 text-[10px] font-bold text-emerald-800 dark:text-emerald-200 mb-2 border border-emerald-300 dark:border-emerald-700">
                <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4 4a2 2 0 00-2 2v4a2 2 0 002 2V6h10a2 2 0 00-2-2H4zm2 6a2 2 0 012-2h8a2 2 0 012 2v4a2 2 0 01-2 2H8a2 2 0 01-2-2v-4zm6 4a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                </svg>
                First in Ethiopia
              </div>
              
              <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-slate-100 mb-2 leading-tight">
                Turn Your Data Into <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-600 to-orange-600 dark:from-amber-400 dark:to-orange-400">Income</span>
              </h3>
              
              <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 mb-3 leading-relaxed">
                Own valuable data? <strong className="text-amber-700 dark:text-amber-400">Ethiopia's first data marketplace</strong> lets you monetize or exchange it. 
                Turn your data assets into revenue on <strong>Dasesa Data Marketplace</strong>.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center md:justify-start gap-2 mb-3">
                <a
                  href="https://dasesa.co"
                  target="_blank"
                  rel="noopener noreferrer sponsored"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-amber-600 to-orange-600 text-white text-sm font-bold hover:from-amber-700 hover:to-orange-700 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all"
                >
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  Start Monetizing Your Data
                </a>
              </div>

              <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 text-xs">
                <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-400 font-medium">
                  <svg className="h-3 w-3 text-emerald-600 dark:text-emerald-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Sell or Share
                </span>
                <span className="text-slate-400">•</span>
                <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-400 font-medium">
                  <svg className="h-3 w-3 text-emerald-600 dark:text-emerald-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Secure Platform
                </span>
                <span className="text-slate-400">•</span>
                <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-400 font-medium">
                  <svg className="h-3 w-3 text-emerald-600 dark:text-emerald-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Fair Pricing
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Top Collaborations */}
      <section id="top-collaborations" className="reveal mx-auto max-w-6xl px-4 sm:px-6 py-12 scroll-mt-24">
        <SectionHeading title="Top Collaborations" subtitle="International partners & local collaboration modes" />
        <TopCountries refreshKey={refreshKey} />
      </section>

      {/* Retractions (alt bg) */}
      <div className="bg-gradient-to-br from-rose-50/40 via-orange-50/30 to-slate-50/40 dark:from-rose-950/20 dark:via-orange-950/20 dark:to-slate-950/20">
        <section id="retractions" className="reveal mx-auto max-w-6xl px-4 sm:px-6 py-12 scroll-mt-24">
          <SectionHeading title="Retractions" subtitle="Ethiopia-affiliated retracted works & university counts" />
          <RetractionsCard refreshKey={refreshKey} />
        </section>
      </div>

      {/* ✅ Survey Ad #2: Direct Payment */}
      <section className="reveal mx-auto max-w-6xl px-4 sm:px-6 py-8">
        <div className="relative overflow-hidden rounded-xl border-2 border-purple-200 dark:border-purple-800 bg-gradient-to-br from-purple-50 via-white to-indigo-50 dark:from-purple-950 dark:via-slate-900 dark:to-indigo-950 shadow-lg hover:shadow-2xl transition-shadow">
          {/* Advertisement Label */}
          <div className="absolute top-2 right-2 z-10">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900/90 dark:bg-white/95 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white dark:text-slate-900 backdrop-blur-sm border border-white/20">
              <span className="inline-block h-1 w-1 rounded-full bg-purple-400 animate-pulse" />
              Advertisement
            </span>
          </div>

          <div className="flex flex-col md:flex-row items-center gap-4 p-4 sm:p-5">
            {/* Left: Image */}
            <div className="relative w-full md:w-1/3 lg:w-1/4 shrink-0">
              <div className="relative aspect-[4/3] rounded-lg overflow-hidden shadow-xl ring-2 ring-purple-200 dark:ring-purple-800">
                <img
                  src="https://slelguoygbfzlpylpxfs.supabase.co/storage/v1/object/public/document-uploads/InstantTranslation-1759534628351.jpg"
                  alt="Multilingual survey platform"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-purple-900/30 to-transparent" />
              </div>
            </div>

            {/* Right: Content */}
            <div className="flex-1 text-center md:text-left">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-100 to-yellow-100 dark:from-amber-900/40 dark:to-yellow-900/40 px-3 py-1 text-[10px] font-bold text-amber-800 dark:text-amber-200 mb-2 border border-amber-300 dark:border-amber-700">
                <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M7 2a1 1 0 011 1v1h3a1 1 0 110 2H9.578a18.87 18.87 0 01-1.724 4.78c.29.354.596.696.914 1.026a1 1 0 11-1.44 1.389c-.188-.196-.373-.396-.554-.6a19.098 19.098 0 01-3.107 3.567 1 1 0 01-1.334-1.49 17.087 17.087 0 003.13-3.733 18.992 18.992 0 01-1.487-2.494 1 1 0 111.79-.89c.234.47.489.928.764 1.372.417-.934.752-1.913.997-2.927H3a1 1 0 110-2h3V3a1 1 0 011-1zm6 6a1 1 0 01.894.553l2.991 5.982a.869.869 0 01.02.037l.99 1.98a1 1 0 11-1.79.895L15.383 16h-4.764l-.724 1.447a1 1 0 11-1.788-.894l.99-1.98.019-.038 2.99-5.982A1 1 0 0113 8zm-1.382 6h2.764L13 11.236 11.618 14z" clipRule="evenodd" />
                </svg>
                4 Local Languages
              </div>
              
              <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-slate-100 mb-2 leading-tight">
                Reach <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-indigo-600 dark:from-purple-400 dark:to-indigo-400">Every Ethiopian</span> in Their Language
              </h3>
              
              <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 mb-3 leading-relaxed">
                Create surveys with <strong className="text-purple-700 dark:text-purple-400">instant translation</strong> into 4 local languages. 
                Participants choose their preferred language — no barriers, better data quality. 
                Powered by <strong>Dasesa Survey Platform</strong>.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center md:justify-start gap-2 mb-3">
                <a
                  href="https://dasesa.co"
                  target="_blank"
                  rel="noopener noreferrer sponsored"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-sm font-bold hover:from-purple-700 hover:to-indigo-700 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all"
                >
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
                  </svg>
                  Start Your Multilingual Survey
                </a>
              </div>

              <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 text-xs">
                <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-400 font-medium">
                  <svg className="h-3 w-3 text-purple-600 dark:text-purple-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Instant Translation
                </span>
                <span className="text-slate-400">•</span>
                <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-400 font-medium">
                  <svg className="h-3 w-3 text-purple-600 dark:text-purple-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  User Choice
                </span>
                <span className="text-slate-400">•</span>
                <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-400 font-medium">
                  <svg className="h-3 w-3 text-purple-600 dark:text-purple-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Better Data Quality
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Templates */}
      <TemplatesSection refreshKey={refreshKey} />
    </>
  );
}