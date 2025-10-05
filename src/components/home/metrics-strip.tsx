"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BookOpen,
  University,
  Globe2,
  Users,
  UserCheck,
  HelpCircle,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  ReferenceDot,
  LineChart,
  Line,
} from "recharts";

type MetricsResponse = {
  papers_et: number;
  institutions_et: number;
  institutions_non_et_incl_unknown: number;
  authors_et: number;
  authors_non_et_incl_unknown: number;
};

type TrendPoint = { year: number; papers: number; citations: number };

const numberFmt = new Intl.NumberFormat();

function Sparkline({ data }: { data: TrendPoint[] }) {
  return (
    <div className="h-8 w-20 ml-2 hidden sm:block">
      <ResponsiveContainer>
        <LineChart data={data}>
          <Line
            type="monotone"
            dataKey="papers"
            stroke="var(--eri-emerald)"
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

function StatCard({
  value,
  label,
  helpText,
  Icon,
  loading,
  colorClass,
  sparkData,
}: {
  value: number | null;
  label: string;
  helpText: string;
  Icon: React.ComponentType<{ className?: string }>;
  loading?: boolean;
  colorClass: string;
  sparkData: TrendPoint[];
}) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (loading || typeof value !== "number") return;
    let raf = 0;
    const startVal = 0;
    const endVal = value;
    const duration = 1200;
    let startTime: number | null = null;

    const tick = (ts: number) => {
      if (startTime == null) startTime = ts;
      const elapsed = ts - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(startVal + (endVal - startVal) * eased);
      setDisplay(current);
      if (progress < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, loading]);

  return (
    <div className="group flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/60 dark:bg-white/5 p-4 shadow-sm hover:shadow-md hover:scale-[1.02] transition-transform duration-300">
      <div className="flex items-start gap-3">
        <div
          className={`rounded-xl p-3 bg-gradient-to-br ${colorClass} text-white shadow-sm`}
        >
          <Icon className="h-8 w-8" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            {loading ? (
              <Skeleton className="h-10 w-32" />
            ) : (
              <div
                className={`text-3xl sm:text-4xl font-extrabold tabular-nums`}
                role="status"
                aria-live="polite"
              >
                {typeof value === "number" ? numberFmt.format(display) : "—"}
              </div>
            )}
            <Sparkline data={sparkData} />

            <TooltipProvider delayDuration={200}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    aria-label="More info"
                    className="ml-1 text-muted-foreground hover:text-foreground"
                  >
                    <HelpCircle className="h-4 w-4" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="top" className="max-w-xs text-xs leading-snug">
                  {helpText}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>

          <div className="mt-1 text-sm sm:text-base text-muted-foreground leading-snug whitespace-normal break-words hyphens-auto">
            {label}
          </div>
        </div>
      </div>
    </div>
  );
}

export function MetricsStrip({ refreshKey }: { refreshKey?: number }) {
  const [metrics, setMetrics] = useState<MetricsResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const [trends, setTrends] = useState<TrendPoint[] | null>(null);
  const [trendsLoading, setTrendsLoading] = useState<boolean>(true);
  const [trendIdx, setTrendIdx] = useState(0);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const res = await fetch(`/api/metrics?_t=${Date.now()}`, { cache: "no-store" });
        if (!res.ok) throw new Error("Failed to load metrics");
        const data: MetricsResponse = await res.json();
        if (alive) setMetrics(data);
      } catch {
        if (alive) setMetrics(null);
      } finally {
        if (alive) setLoading(false);
      }
    };
    load();
    return () => {
      alive = false;
    };
  }, [refreshKey]);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const r = await fetch(`/api/trends/yearly?_t=${Date.now()}`, { cache: "force-cache" });
        if (!r.ok) throw new Error("Failed to load yearly trends");
        const rows: TrendPoint[] = await r.json();
        if (alive) setTrends(rows);
      } catch {
        if (alive) setTrends([]);
      } finally {
        if (alive) setTrendsLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [refreshKey]);

  useEffect(() => {
    if (!trends?.length) return;
    const id = setInterval(
      () => setTrendIdx((i) => (i + 1) % trends.length),
      1400
    );
    return () => clearInterval(id);
  }, [trends]);

  const yearRange = useMemo(() => {
    if (!trends?.length) return "";
    const min = trends[0].year;
    const max = trends[trends.length - 1].year;
    return `${min}–${max}`;
  }, [trends]);

  const items = useMemo(
    () => [
      {
        key: "papers_et",
        label: "Scientific papers published by Ethiopian-affiliated authors",
        helpText: "Total scholarly works with at least one Ethiopian institution affiliation.",
        value: metrics?.papers_et ?? null,
        Icon: BookOpen,
        colorClass: "from-emerald-500 to-emerald-700",
      },
      {
        key: "institutions_et",
        label: "Ethiopian institutions represented",
        helpText: "Unique Ethiopian institutions with affiliated authors.",
        value: metrics?.institutions_et ?? null,
        Icon: University,
        colorClass: "from-blue-500 to-blue-700",
      },
      {
        key: "institutions_non_et_incl_unknown",
        label: "Non-Ethiopian collaborating institutions",
        helpText: "Distinct co-author institutions from abroad or unknown.",
        value: metrics?.institutions_non_et_incl_unknown ?? null,
        Icon: Globe2,
        colorClass: "from-yellow-500 to-amber-600",
      },
      {
        key: "authors_non_et_incl_unknown",
        label: "Non-Ethiopian collaborating authors",
        helpText: "Distinct foreign (or unknown) co-authors collaborating with Ethiopians.",
        value: metrics?.authors_non_et_incl_unknown ?? null,
        Icon: UserCheck,
        colorClass: "from-slate-600 to-slate-800",
      },
      {
        key: "authors_et",
        label: "Ethiopian affiliated authors",
        helpText: "Distinct authors affiliated with Ethiopian institutions.",
        value: metrics?.authors_et ?? null,
        Icon: Users,
        colorClass: "from-red-500 to-red-700",
      },
    ],
    [metrics]
  );

  const tickerFacts = [
    "Ethiopian research output has grown steadily in the last decade 📈",
    "International collaborations now span 100+ institutions 🌍",
    "Medicine and Agriculture remain top publishing fields 🌾💊",
    "More than 20,000 papers tracked since 2000 📝",
  ];
  const [factIdx, setFactIdx] = useState(0);
  useEffect(() => {
    const t = setInterval(
      () => setFactIdx((i) => (i + 1) % tickerFacts.length),
      5000
    );
    return () => clearInterval(t);
  }, []);

  return (
    <div className="w-full rounded-2xl border border-slate-200 bg-slate-50 shadow-sm p-6 sm:p-8 dark:bg-slate-900 dark:border-slate-800">
      <div className="h-[4px] w-full rounded-t-2xl mb-5 bg-[linear-gradient(90deg,#0F9D58,#F4B400,#DB4437)] animate-[pulse_5s_ease_infinite]" />

      <div className="mb-3">
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-200">
          Ethiopian Research Snapshot
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-200/80">
          All-time totals • refreshed weekly
        </p>
      </div>

      {/* Mini yearly trends chart */}
      {trendsLoading ? (
        <div className="mb-5 h-36 sm:h-40 rounded-xl bg-white/50 dark:bg-white/5 animate-pulse" />
      ) : trends && trends.length > 0 ? (
        <div className="mb-5 rounded-xl border border-slate-200/60 bg-white/60 p-3 shadow-sm dark:bg-white/5 dark:border-white/10">
          <div className="flex items-baseline justify-between">
            <div className="text-sm font-medium">Yearly output & citations</div>
            <div className="text-xs text-muted-foreground">{yearRange}</div>
          </div>
          <div className="h-36 sm:h-40 mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trends}>
                <defs>
                  <linearGradient id="gPapers" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--eri-emerald)" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="var(--eri-emerald)" stopOpacity={0.05} />
                  </linearGradient>
                  <linearGradient id="gCites" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--eri-deep-blue)" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="var(--eri-deep-blue)" stopOpacity={0.05} />
                  </linearGradient>
                </defs>

                <XAxis dataKey="year" tickMargin={6} tick={{ fontSize: 11 }} />
                <YAxis
                  tick={{ fontSize: 11 }}
                  width={42}
                  tickFormatter={(n: number) =>
                    Intl.NumberFormat("en", { notation: "compact" }).format(n)
                  }
                />
                <RechartsTooltip
                  formatter={(v: any) => numberFmt.format(Number(v))}
                  labelFormatter={(l) => `Year ${l}`}
                />
                <Area
                  type="monotone"
                  dataKey="papers"
                  name="Papers"
                  stroke="var(--eri-emerald)"
                  strokeWidth={2}
                  fill="url(#gPapers)"
                  animationDuration={700}
                />
                <Area
                  type="monotone"
                  dataKey="citations"
                  name="Citations"
                  stroke="var(--eri-deep-blue)"
                  strokeWidth={2}
                  fill="url(#gCites)"
                  animationDuration={700}
                />
                {trends.length > 0 && (
                  <ReferenceDot
                    x={trends[trendIdx]?.year}
                    y={trends[trendIdx]?.papers}
                    r={4}
                    isFront
                    fill="var(--eri-emerald)"
                    stroke="white"
                    strokeWidth={1.5}
                  />
                )}
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      ) : null}

      {/* Stat Cards */}
      <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((it) => (
          <StatCard
            key={it.key}
            value={it.value}
            label={it.label}
            helpText={it.helpText}
            Icon={it.Icon}
            loading={loading}
            colorClass={it.colorClass}
            sparkData={trends ?? []}
          />
        ))}
      </div>

      {/* Facts ticker */}
      <div className="mt-6 text-sm text-slate-600 dark:text-slate-300 italic animate-fade">
        {tickerFacts[factIdx]}
      </div>
    </div>
  );
}

export default MetricsStrip;