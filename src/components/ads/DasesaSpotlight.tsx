"use client";

import { useState } from "react";
import Link from "next/link";
import { Play, ShieldCheck, DollarSign, BarChart3, CheckCircle2 } from "lucide-react";

// Optional: pass your own video & poster URLs via props later if you want.
const DEFAULT_VIDEO =
  "https://your-public-video-url.example.com/dasesa/intro.mp4";
const DEFAULT_POSTER =
  "https://your-public-assets.example.com/dasesa/posters/intro-poster.jpg";

export default function DasesaSpotlight() {
  const [showVideo, setShowVideo] = useState(false);

  return (
    <section
      aria-labelledby="dasesa-spotlight-title"
      className="w-full rounded-2xl border border-slate-200 bg-gradient-to-br from-white to-slate-50 shadow-sm p-6 sm:p-8 dark:from-slate-900 dark:to-slate-950 dark:border-slate-800"
    >
      {/* Accent bar */}
      <div className="h-[3px] w-full rounded-t-2xl mb-5 bg-[linear-gradient(90deg,#007B3E,#FDB813,#1E2A5E)]" />

      <div className="flex flex-col-reverse gap-6 lg:grid lg:grid-cols-2 lg:items-stretch">
        {/* Left: copy & CTAs */}
        <div className="flex flex-col justify-between">
          <div>
            <h3
              id="dasesa-spotlight-title"
              className="text-2xl sm:text-3xl font-bold tracking-tight"
            >
              Dasesa: Monetize Insight. Modernize Data Collection.
            </h3>
            <p className="mt-2 text-sm sm:text-base text-muted-foreground">
              Dasesa helps Ethiopian researchers and institutions run{" "}
              <strong>paid surveys</strong>, securely collect field data, and
              ethically monetize research insights—at scale.
            </p>

            {/* Key bullets */}
            <ul className="mt-4 space-y-2 text-sm sm:text-base">
              <li className="flex items-start gap-2">
                <ShieldCheck className="h-5 w-5 text-[var(--eri-deep-blue)]" />
                <span>
                  <strong>Ethics & privacy</strong> first—consent flows, audit logs, and secure storage.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <DollarSign className="h-5 w-5 text-[var(--eri-emerald)]" />
                <span>
                  <strong>Paid survey campaigns</strong> with transparent payouts and dashboards.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <BarChart3 className="h-5 w-5 text-[var(--eri-sun)]" />
                <span>
                  <strong>Modern field tools</strong>—offline mobile forms, device checks, GPS & media.
                </span>
              </li>
            </ul>
          </div>

          {/* CTAs */}
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="https://dasesa.example.com/surveys"
              target="_blank"
              className="inline-flex items-center justify-center rounded-full bg-[var(--eri-emerald)] px-5 py-2.5 text-white font-semibold hover:opacity-90"
            >
              Join paid surveys
            </Link>
            <Link
              href="https://dasesa.example.com/demo"
              target="_blank"
              className="inline-flex items-center justify-center rounded-full border border-slate-300 px-5 py-2.5 font-semibold hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
            >
              Request a demo
            </Link>
          </div>

          {/* Trust markers */}
          <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <CheckCircle2 className="h-4 w-4 text-[var(--eri-emerald)]" />
              GDPR-aware
            </span>
            <span className="inline-flex items-center gap-1">
              <CheckCircle2 className="h-4 w-4 text-[var(--eri-emerald)]" />
              IRB-friendly workflows
            </span>
            <span className="inline-flex items-center gap-1">
              <CheckCircle2 className="h-4 w-4 text-[var(--eri-emerald)]" />
              Offline data capture
            </span>
          </div>
        </div>

        {/* Right: video spotlight */}
        <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-100 aspect-video dark:border-slate-800 dark:bg-slate-800">
          {!showVideo ? (
            <button
              type="button"
              onClick={() => setShowVideo(true)}
              className="group relative h-full w-full"
              aria-label="Play Dasesa feature video"
            >
              {/* Poster */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={DEFAULT_POSTER}
                alt="Dasesa feature video"
                className="h-full w-full object-cover"
                loading="lazy"
                decoding="async"
              />
              {/* Overlay gradient + play button */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/10 to-transparent" />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-sm font-semibold shadow group-hover:bg-white">
                  <Play className="h-4 w-4" />
                  Watch 45s overview
                </span>
              </div>
            </button>
          ) : (
            <video
              className="h-full w-full"
              controls
              autoPlay
              poster={DEFAULT_POSTER}
              preload="metadata"
            >
              <source src={DEFAULT_VIDEO} type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          )}
        </div>
      </div>
    </section>
  );
}
