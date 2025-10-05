"use client";

import useSWR from "swr";
import { useInView } from "react-intersection-observer";
import { PairSeries } from "@/types/collab";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export function CollabSparkline({ instA, instB, months = 12 }: { instA: string; instB: string; months?: number }) {
  const { ref, inView } = useInView({ rootMargin: "100px" });
  const shouldFetch = inView && !!instA && !!instB;
  const { data } = useSWR<PairSeries>(
    shouldFetch ? `/api/collab/pairs/month?inst_a=${encodeURIComponent(instA)}&inst_b=${encodeURIComponent(instB)}&months=${months}` : null,
    fetcher,
    { refreshInterval: 0, revalidateOnFocus: false }
  );

  const points = data?.series ?? [];
  const w = 100;
  const h = 24;
  let d = "";
  if (points.length > 0) {
    const xs = points.map((_, i) => (i / (points.length - 1)) * (w - 2) + 1);
    const vals = points.map((p) => p.frac_works);
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const norm = (v: number) => (max === min ? 0.5 * h : h - ((v - min) / (max - min)) * (h - 4) - 2);
    d = xs
      .map((x, i) => `${i === 0 ? "M" : "L"}${x.toFixed(2)},${norm(vals[i]).toFixed(2)}`)
      .join(" ");
  }

  return (
    <div ref={ref} className="h-6 w-24">
      <svg viewBox={`0 0 ${w} ${h}`} className="h-6 w-24">
        <path d={d} fill="none" stroke="currentColor" strokeWidth={1.5} className="text-muted-foreground" />
      </svg>
    </div>
  );
}