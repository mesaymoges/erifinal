"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { X, ShieldCheck, Users, Clock, CalendarDays } from "lucide-react";

interface SurveyAdProps {
  variant?: "banner" | "inline" | "square" | "portrait";
  showTimeChip?: boolean;
  showTrustLine?: boolean;
  showSocialProof?: boolean;
  deadlineText?: string;
  contextLabel?: "Authors" | "Institutions" | "Works" | "Analytics" | "Research" | string;
  preset?: "benefit" | "loss" | "curiosity";
}

// Simple, reusable ad component for the survey CTA with dismiss + frequency capping
export const SurveyAd = ({
  variant = "banner",
  showTimeChip = true,
  showTrustLine = true,
  showSocialProof = true,
  deadlineText,
  contextLabel,
  preset = "benefit"
}: SurveyAdProps) => {
  const href =
  "https://test-web.dasesa.co/survey/respond/external/sHLn2XsY90J3rIYB2g92";

  const [visible, setVisible] = useState(false);
  const pathname = usePathname?.() || "/";

  // Use the newly attached images (portrait-friendly and landscape-friendly)
  const imgSquareOrBanner =
  "https://slelguoygbfzlpylpxfs.supabase.co/storage/v1/object/public/document-uploads/2J0A4433-1758831161670.JPG";
  const imgPortrait =
  "https://slelguoygbfzlpylpxfs.supabase.co/storage/v1/object/public/document-uploads/2J0A4458-1758831218168.JPG";

  useEffect(() => {
    try {
      const hideUntil = Number(localStorage.getItem("eri_survey_ad_hide_until") || 0);
      if (Date.now() < hideUntil) {
        setVisible(false);
        return;
      }
      // Always show unless explicitly dismissed
      setVisible(true);
    } catch {
      // Fallback: show if storage unavailable
      setVisible(true);
    }
  }, []);

  const handleDismiss = () => {
    try {
      const dayMs = 24 * 60 * 60 * 1000;
      localStorage.setItem("eri_survey_ad_hide_until", String(Date.now() + dayMs));
    } catch {}
    setVisible(false);
  };

  // Auto-personalize by route if no explicit context provided
  const inferredContext = (() => {
    if (pathname.startsWith("/authors")) return "Authors";
    if (pathname.startsWith("/institutions")) return "Institutions";
    if (pathname.startsWith("/works")) return "Works";
    if (pathname.startsWith("/dashboard") || pathname.startsWith("/insights")) return "Analytics";
    return "Research";
  })();
  const ctx = (contextLabel || inferredContext) as string;

  // Variant copy presets
  const { headline, subline, ctaLabel } = (() => {
    const lc = ctx.toLowerCase();
    const baseCTA = "Take the 2‑min survey";
    if (preset === "loss") {
      return {
        headline: `Don't miss your ${lc === "research" ? "2025 snapshot" : `${ctx} 2025 snapshot`}.`,
        subline: "Contribute this week to be included.",
        ctaLabel: baseCTA
      } as const;
    }
    if (preset === "curiosity") {
      return {
        headline: `Find the one metric ${lc === "research" ? "Ethiopian researchers" : ctx} care about most in 2025.`,
        subline: "Private, aggregated, results shared.",
        ctaLabel: baseCTA
      } as const;
    }
    // benefit (default)
    const benefitTarget = lc === "research" ? "Ethiopian research priorities" : `${lc} rankings`;
    return {
      headline: `Shape ${benefitTarget} in 2 minutes.`,
      subline: "Private, aggregated, and shared with participants.",
      ctaLabel: baseCTA
    } as const;
  })();

  const TimeChip = showTimeChip ?
  <Badge variant="secondary" className="bg-[var(--eri-sun)]/15 text-[var(--eri-deep-blue)] border-0">
      <Clock className="mr-1 h-3.5 w-3.5" /> 2 min
    </Badge> :
  null;

  const DeadlineChip = deadlineText ?
  <Badge variant="secondary" className="bg-[var(--eri-accent-red)]/10 text-[var(--eri-accent-red)] border-0">
      <CalendarDays className="mr-1 h-3.5 w-3.5" /> {deadlineText}
    </Badge> :
  null;

  const TrustRow = showTrustLine ?
  <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
      <ShieldCheck className="h-3.5 w-3.5 text-[var(--eri-emerald)]" />
      <span>Private • Aggregated • ERI</span>
    </div> :
  null;

  const SocialProof = showSocialProof ?
  <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
      <Users className="h-3.5 w-3.5 text-[var(--eri-deep-blue)]" />
      <span>2,100+ researchers have participated</span>
    </div> :
  null;

  if (!visible) return null;

  // Square layout (1:1) — image on top, text + CTA below
  if (variant === "square") {
    return (
      <Card className="relative overflow-hidden">
        <CardContent className="p-0">
          <div className="relative aspect-square w-full overflow-hidden">
            <img
              src={imgSquareOrBanner}
              alt="Participate in survey"
              className="h-full w-full object-cover"
              loading="lazy" />

            {/* Ad label + dismiss over image */}
            <div className="absolute left-3 top-3">
              <Badge variant="secondary" className="bg-muted/90 text-xs text-muted-foreground">Ad</Badge>
              <span className="sr-only">Advertisement</span>
            </div>
            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Dismiss advertisement"
              className="absolute right-2 top-2 inline-flex h-7 w-7 items-center justify-center rounded-md bg-white/70 text-muted-foreground backdrop-blur hover:bg-white/90">

              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="p-4">
            <p className="text-base font-semibold leading-tight">{headline}</p>
            <p className="mt-1 text-sm text-muted-foreground">{subline}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {TimeChip}
              {DeadlineChip}
            </div>
            {TrustRow}
            {SocialProof}
            <div className="mt-3">
              <Button asChild className="bg-[var(--eri-emerald)] hover:bg-[color-mix(in_oklab,var(--eri-emerald),black_10%)]">
                <Link href={href} target="_blank" rel="noopener noreferrer nofollow sponsored" aria-label="Take the survey (advertisement)">
                  {ctaLabel}
                </Link>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>);

  }

  // Portrait/tall layout — image left on large screens, stacked on small screens
  if (variant === "portrait") {
    return (
      <Card className="relative overflow-hidden">
        <CardContent className="p-4 sm:p-6">
          <div className="absolute left-3 top-3">
            <Badge variant="secondary" className="bg-muted text-xs text-muted-foreground">Ad</Badge>
            <span className="sr-only">Advertisement</span>
          </div>
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Dismiss advertisement"
            className="absolute right-2 top-2 inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted/60">

            <X className="h-4 w-4" />
          </button>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-[240px_1fr]">
            <div className="relative aspect-[3/4] overflow-hidden rounded-md">
              <img
                src={imgPortrait}
                alt="Participate in survey"
                className="h-full w-full object-cover"
                loading="lazy" />

            </div>
            <div className="flex flex-col justify-center gap-2">
              <p className="text-base font-semibold leading-tight">{headline}</p>
              <p className="text-sm text-muted-foreground">{subline}</p>
              <div className="flex flex-wrap items-center gap-2">
                {TimeChip}
                {DeadlineChip}
              </div>
              {TrustRow}
              {SocialProof}
              <div className="pt-1">
                <Button asChild className="bg-[var(--eri-emerald)] hover:bg-[color-mix(in_oklab,var(--eri-emerald),black_10%)]">
                  <Link href={href} target="_blank" rel="noopener noreferrer nofollow sponsored" aria-label="Take the survey (advertisement)">
                    {ctaLabel}
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
        <div className="pointer-events-none absolute inset-x-0 -bottom-8 h-16 bg-gradient-to-r from-[var(--eri-emerald)/8] via-[var(--eri-sun)/8] to-[var(--eri-deep-blue)/8]" />
      </Card>);

  }

  // Default: banner or inline (existing layout)
  return (
    <Card
      className="!w-full !h-full">





      <CardContent className={variant === "banner" ? "p-4 sm:p-6" : "p-3 sm:p-4"}>
        {/* Ad label */}
        <div className="absolute left-3 top-3">
          <Badge variant="secondary" className="bg-muted text-xs text-muted-foreground">Ad</Badge>
          <span className="sr-only">Advertisement</span>
        </div>
        {/* Dismiss */}
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss advertisement"
          className="absolute right-2 top-2 inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted/60">

          <X className="h-4 w-4" />
        </button>

        <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-[1fr_auto]">
          <div className="flex items-start gap-4">
            <img
              src={imgSquareOrBanner}
              alt="Participate in survey"
              className={variant === "banner" ? "h-16 w-16 rounded-md object-cover sm:h-20 sm:w-20" : "h-12 w-12 rounded-md object-cover sm:h-14 sm:w-14"}
              loading="lazy" />

            <div>
              <p className={variant === "banner" ? "text-base font-semibold leading-tight" : "text-sm font-semibold leading-tight"}>{headline}</p>
              <p className={variant === "banner" ? "mt-1 text-sm text-muted-foreground" : "mt-1 text-xs text-muted-foreground"}>{subline}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {TimeChip}
                {DeadlineChip}
              </div>
              {TrustRow}
              {SocialProof}
            </div>
          </div>
          <div className="flex justify-start sm:justify-end">
            <Button asChild className="bg-[var(--eri-emerald)] hover:bg-[color-mix(in_oklab,var(--eri-emerald),black_10%)]">
              <Link href={href} target="_blank" rel="noopener noreferrer nofollow sponsored" aria-label="Take the survey (advertisement)">
                {ctaLabel}
              </Link>
            </Button>
          </div>
        </div>
      </CardContent>
      {/* subtle brand accent */}
      <div className="pointer-events-none absolute inset-x-0 -bottom-8 h-16 bg-gradient-to-r from-[var(--eri-emerald)/8] via-[var(--eri-sun)/8] to-[var(--eri-deep-blue)/8]" />
    </Card>);

};

export default SurveyAd;