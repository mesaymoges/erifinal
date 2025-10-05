"use client";

import useSWR from "swr";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { PairRow } from "@/types/collab";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export function TopCollabTile() {
  const { data, isLoading } = useSWR<{ items: PairRow[] }>(
    "/api/collab/pairs?category=ET-ET&sort=strength&limit=1&offset=0&window=24m",
    fetcher,
    { revalidateOnFocus: false, refreshInterval: 20 * 60 * 1000 }
  );

  const row = data?.items?.[0];

  return (
    <Card className="mx-auto mt-6 w-full max-w-6xl">
      <Link href="/collaborations" className="block p-4 hover:opacity-90">
        <div className="text-sm text-muted-foreground">Top Collaboration (24m)</div>
        {isLoading ? (
          <div className="mt-2 h-6 w-2/3 animate-pulse rounded bg-muted" />
        ) : row ? (
          <div className="mt-1 flex flex-wrap items-baseline gap-2 text-lg">
            <span>{row.inst_a_name}</span>
            <span className="text-muted-foreground">↔</span>
            <span>{row.inst_b_name}</span>
            <span className="ml-2 rounded-full bg-emerald-50 px-2 py-0.5 text-xs text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300">
              Strength {row.strength_frac_recency?.toFixed(3)}
            </span>
          </div>
        ) : (
          <div className="mt-2 text-sm text-muted-foreground">No data</div>
        )}
      </Link>
    </Card>
  );
}