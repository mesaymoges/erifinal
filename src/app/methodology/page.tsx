"use client";

// src/app/methodology/page.tsx
// A rich, 2D-animated methodology page for ERI — Ethiopian Research Index
// - Uses Tailwind + shadcn/ui components
// - Framer Motion for tasteful 2D animations
// - Recharts for a simple animated area chart (decorative/illustrative)

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip as UiTooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Database,
  RefreshCw,
  Globe,
  Users,
  BookmarkCheck,
  LineChart,
  School,
  Sparkles,
  ShieldCheck,
  Clock,
  Link2,
  BarChart3,
  Info,
} from "lucide-react";

// Recharts (client-side chart)
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip as ReTooltip,
  ReferenceDot,
  Legend,
} from "recharts";

// -----------------------------
// Small helpers
// -----------------------------
const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" } },
};

function SectionTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-6">
      <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
        {title}
      </h2>
      {subtitle ? (
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300/80">{subtitle}</p>
      ) : null}
    </div>
  );
}

function KeyRow({
  icon: Icon,
  title,
  desc,
}: {
  icon: any;
  title: string;
  desc: string;
}) {
  return (
    <motion.div variants={fadeUp} className="flex items-start gap-3">
      <div className="mt-1">
        <Icon className="h-5 w-5 text-[var(--eri-emerald)]" />
      </div>
      <div>
        <div className="font-medium leading-tight">{title}</div>
        <div className="text-sm text-slate-600 dark:text-slate-300/80">{desc}</div>
      </div>
    </motion.div>
  );
}

// -----------------------------
// Decorative area chart data (illustrative only)
// -----------------------------
const makeYearSeries = () => {
  const start = 2015;
  const end = new Date().getFullYear();
  const years = Array.from({ length: end - start + 1 }, (_, i) => start + i);
  // Slight upward trend + small wave for visual interest
  return years.map((y, i) => ({
    year: String(y),
    papers: Math.round(220 + i * 30 + 30 * Math.sin(i / 2)),
    citations: Math.round(1200 + i * 110 + 90 * Math.cos(i / 2)),
  }));
};

// -----------------------------
// Page
// -----------------------------
export default function MethodologyPage() {
  const data = useMemo(() => makeYearSeries(), []);
  const [activeIdx, setActiveIdx] = useState(0);

  // Animate a small dot across the chart
  useEffect(() => {
    if (data.length <= 1) return;
    const id = setInterval(() => {
      setActiveIdx((i) => (i + 1) % data.length);
    }, 1200);
    return () => clearInterval(id);
  }, [data.length]);

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      {/* Header / Hero */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative overflow-hidden rounded-3xl border border-slate-200 bg-slate-50 dark:bg-slate-900 dark:border-slate-800"
      >
        {/* Ethiopia-inspired top bar */}
        <div className="h-[3px] w-full bg-[linear-gradient(90deg,#0F9D58,#F4B400,#DB4437)]" />

        <div className="grid gap-6 p-6 sm:grid-cols-2 sm:p-8">
          <div className="flex flex-col justify-center">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              How we compute rankings
            </h1>
            <p className="mt-2 text-slate-600 dark:text-slate-300/80">
              Transparent, reproducible, and refreshed weekly — powered by public scholarly data.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Badge className="bg-[var(--eri-emerald)] hover:bg-[var(--eri-emerald)]/90">OpenAlex</Badge>
              <Badge variant="secondary">2015 → today</Badge>
              <Badge variant="secondary">Weekly refresh</Badge>
              <Badge variant="outline" className="gap-1">
                <Clock className="h-3.5 w-3.5" /> All‑time & 24m
              </Badge>
            </div>
          </div>

          {/* Decorative chart card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.05 }}
          >
            <Card className="h-full w-full">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <LineChart className="h-4 w-4 text-[var(--eri-emerald)]" />
                  Ethiopia‑affiliated research growth (illustrative)
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data} margin={{ top: 10, right: 16, bottom: 0, left: 0 }}>
                      <defs>
                        <linearGradient id="gPapers" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#0F9D58" stopOpacity={0.35} />
                          <stop offset="100%" stopColor="#0F9D58" stopOpacity={0.05} />
                        </linearGradient>
                        <linearGradient id="gCites" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#2563EB" stopOpacity={0.35} />
                          <stop offset="100%" stopColor="#2563EB" stopOpacity={0.05} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                      <XAxis dataKey="year" tickMargin={8} />
                      <YAxis hide />
                      <ReTooltip cursor={{ stroke: "#94a3b8", strokeDasharray: 4 }} />
                      <Legend verticalAlign="top" height={24} />
                      <Area type="monotone" dataKey="papers" name="Papers" stroke="#0F9D58" fill="url(#gPapers)" strokeWidth={2} />
                      <Area type="monotone" dataKey="citations" name="Citations" stroke="#2563EB" fill="url(#gCites)" strokeWidth={2} />
                      {data[activeIdx] ? (
                        <ReferenceDot
                          x={data[activeIdx].year}
                          y={data[activeIdx].papers}
                          r={5}
                          fill="#0F9D58"
                          stroke="white"
                          strokeWidth={2}
                        />
                      ) : null}
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
                <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
                  *For visual context only. Actual analytics and rankings are computed from your live database.
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </motion.div>

      {/* Methodology blocks */}
      <div className="mt-10">
        <SectionTitle title="Methodology, in plain language" subtitle="Short, verifiable statements about how ERI builds rankings and analytics." />

        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          className="grid gap-6 md:grid-cols-2"
        >
          <Card className="overflow-hidden">
            <div className="h-1 w-full bg-[linear-gradient(90deg,#0F9D58,#F4B400,#DB4437)]" />
            <CardContent className="space-y-4 pt-6">
              <KeyRow icon={Database} title="Data source: OpenAlex" desc="We use the open scholarly index OpenAlex as our source of truth." />
              <KeyRow icon={RefreshCw} title="Coverage: 2015 → today" desc="The corpus spans 2015 to the present and is refreshed weekly." />
              <KeyRow icon={Globe} title="Scope: Ethiopia‑affiliated" desc="We include papers with ≥1 author who lists an Ethiopian institutional affiliation." />
              <KeyRow icon={BookmarkCheck} title="Unique counts" desc="Papers, authors, institutions are counted once each—no duplicates." />
              <KeyRow icon={BarChart3} title="Citations" desc="Citations are the current OpenAlex ‘cited‑by’ totals summed within each view/window." />
            </CardContent>
          </Card>

          <Card className="overflow-hidden">
            <div className="h-1 w-full bg-[linear-gradient(90deg,#0F9D58,#F4B400,#DB4437)]" />
            <CardContent className="space-y-4 pt-6">
              <KeyRow icon={Users} title="Author credit" desc="An author’s totals only include papers where they list an ET affiliation." />
              <KeyRow icon={School} title="Institution shown for authors" desc="We display the author’s most common (or latest) Ethiopian institution." />
              <KeyRow icon={Clock} title="Time windows" desc="We support All‑time and a rolling Last 24 months (24m) perspective." />
              <KeyRow icon={Link2} title="Foreign collaborators" desc="Non‑ET and unknown‑country affiliations are included for collaboration stats." />
              <KeyRow icon={ShieldCheck} title="Curation & caveats" desc="Affiliation metadata can be messy; we apply curated fixes when necessary." />
            </CardContent>
          </Card>
        </motion.div>

        {/* At-a-glance chips */}
        <div className="mt-8 flex flex-wrap items-center gap-2">
          <Badge variant="secondary" className="gap-1"><Sparkles className="h-3.5 w-3.5" /> Transparent math</Badge>
          <Badge variant="secondary" className="gap-1"><LineChart className="h-3.5 w-3.5" /> Reproducible views</Badge>
          <Badge variant="secondary" className="gap-1"><RefreshCw className="h-3.5 w-3.5" /> Weekly refresh</Badge>
          <Badge variant="outline" className="gap-1"><Info className="h-3.5 w-3.5" /> Public data (OpenAlex)</Badge>
        </div>

        <Separator className="my-10" />

        {/* FAQ-style clarifier */}
        <SectionTitle title="What do the charts on ERI reflect?" />
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          className="grid gap-6 md:grid-cols-3"
        >
          <Card variants={fadeUp as any} as={motion.div}>
            <CardHeader>
              <CardTitle className="text-base">All‑time vs 24m</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-slate-600 dark:text-slate-300/80">
              All‑time shows the complete record since 2015. The 24‑month view highlights recent momentum by limiting counts to the last two years.
            </CardContent>
          </Card>

          <Card variants={fadeUp as any} as={motion.div}>
            <CardHeader>
              <CardTitle className="text-base">Raw vs Fractional credit</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-slate-600 dark:text-slate-300/80">
              Where relevant, team outputs can be displayed as raw totals or shared fractionally to fairly represent large collaborations.
            </CardContent>
          </Card>

          <Card variants={fadeUp as any} as={motion.div}>
            <CardHeader>
              <CardTitle className="text-base">Collaboration lens</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-slate-600 dark:text-slate-300/80">
              We surface local (ET‑ET) and international (ET‑non‑ET) collaboration signals using co‑authorship affiliations.
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
