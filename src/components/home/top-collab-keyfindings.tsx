"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import useSWR from "swr";
import { Info, ExternalLink, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer";
import { CollabSparkline } from "@/components/collab/CollabSparkline";
import { type PairRow } from "@/types/collab";

const fetcher = (url: string) => fetch(url).then(r => r.json());

type TabKey = "ET-ET" | "ET-INT";

export function TopCollabKeyFindings() {
  const [tab, setTab] = useState<TabKey>("ET-ET");

  const { data: etet } = useSWR<{ items: PairRow[] }>(
    "/api/collab/pairs?category=ET-ET&sort=strength&limit=5",
    fetcher,
    { refreshInterval: 20 * 60 * 1000 }
  );
  const { data: etint } = useSWR<{ items: PairRow[] }>(
    "/api/collab/pairs?category=ET-INT&sort=strength&limit=5",
    fetcher,
    { refreshInterval: 20 * 60 * 1000 }
  );

  const current = useMemo(() => {
    if (tab === "ET-ET") return etet?.items?.[0];
    return etint?.items?.[0];
  }, [tab, etet, etint]);

  // Simple flag from CC code
  const flag = (cc?: string) => (cc ? cc.toUpperCase() : "");

  return (
    <Card className="mx-auto max-w-6xl">
      <CardHeader className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-[var(--eri-deep-blue)]" />
          <CardTitle className="text-xl font-semibold text-[var(--eri-deep-blue)]">Top Collaboration</CardTitle>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="ghost" size="sm" className="gap-2">
              <Info className="h-4 w-4" />
              Methodology
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-xl">
            <DialogHeader>
              <DialogTitle>How we measure "Top Collaboration"</DialogTitle>
            </DialogHeader>
            <div className="space-y-3 text-sm text-muted-foreground">
              <p>
                We measure collaboration by counting how many papers two universities co-author together (joint publications).
              </p>
              <p>
                To keep it fair, we also use a fractional measure that splits each paper's credit across all participating institutions (e.g., 1/5 if five institutions), so huge consortia don't swamp steady partnerships.
              </p>
              <p>
                We report results for Ethiopia↔Ethiopia and Ethiopia↔International pairs, across All-time and Last 12 months windows, using OpenAlex data refreshed weekly.
              </p>
            </div>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <Tabs value={tab} onValueChange={(v) => setTab(v as TabKey)}>
          <TabsList>
            <TabsTrigger value="ET-ET">ET–ET</TabsTrigger>
            <TabsTrigger value="ET-INT">Ethiopia–International</TabsTrigger>
          </TabsList>
          <div className="mt-3 text-xs text-muted-foreground">
            Strength = recency-weighted fractional coauthorship; Jaccard = overlap of shared outputs; Cosine = similarity of collaboration patterns.
          </div>
          {/* Header row to mirror the view-all table */}
          <div className="mt-3 hidden grid-cols-[1.2fr_1.2fr_0.8fr_0.8fr_0.8fr_0.8fr_1.5fr_auto] gap-3 text-[11px] uppercase tracking-wide text-muted-foreground sm:grid">
            <div>Institution A</div>
            <div>Institution B</div>
            <div>Strength</div>
            <div>Jaccard</div>
            <div>Cosine</div>
            <div>Raw</div>
            <div>Trend</div>
            <div className="justify-self-end">Details</div>
          </div>
          <TabsContent value="ET-ET" className="mt-4">
            {etet?.items?.slice(0, 5).map((r) => (
              <KeyFindingRow key={`${r.inst_a}|${r.inst_b}`} row={r} />
            ))}
          </TabsContent>
          <TabsContent value="ET-INT" className="mt-4">
            {etint?.items?.slice(0, 5).map((r) => (
              <KeyFindingRow key={`${r.inst_a}|${r.inst_b}`} row={r} />
            ))}
          </TabsContent>
        </Tabs>
      </CardContent>
      <CardFooter className="pt-0">
        <Link href="/collaborations" className="inline-flex items-center gap-2 text-sm underline underline-offset-4">
          Explore all collaborations
          <ExternalLink className="h-4 w-4" />
        </Link>
      </CardFooter>
    </Card>
  );
}

function KeyFindingRow({ row }: { row?: PairRow }) {
  if (!row) {
    return (
      <div className="text-sm text-muted-foreground">No data yet. Please check back later.</div>
    );
  }

  const aPath = toPath(row.inst_a);
  const bPath = toPath(row.inst_b);

  return (
    <div className="flex flex-col gap-3 border-b py-3 first:border-t">
      <div className="flex flex-wrap items-center gap-2 text-base">
        <Link href={`/institutions/${aPath}`} className="font-medium hover:underline">
          {row.inst_a_name}
        </Link>
        <span className="text-muted-foreground">[{row.inst_a_cc}]</span>
        <span className="mx-2">↔</span>
        <Link href={`/institutions/${bPath}`} className="font-medium hover:underline">
          {row.inst_b_name}
        </Link>
        <span className="text-muted-foreground">[{row.inst_b_cc}]</span>
      </div>

      <div className="grid grid-cols-1 items-center gap-3 sm:grid-cols-3">
        <div className="grid grid-cols-4 gap-3">
          <Metric label="Strength" value={row.strength_frac_recency} compact />
          <Metric label="Jaccard" value={row.jaccard} compact />
          <Metric label="Cosine" value={row.cosine} compact />
          <Metric label="Raw" value={row.coauthored_works_raw} compact />
        </div>
        <div className="grid grid-cols-2 items-center gap-3 sm:col-span-2">
          <div className="w-full max-w-[360px]">
            <CollabSparkline inst_a={row.inst_a} inst_b={row.inst_b} months={12} />
          </div>
          <div className="justify-self-end">
            <Drawer>
              <DrawerTrigger asChild>
                <Button variant="outline" size="sm">Details</Button>
              </DrawerTrigger>
              <DrawerContent>
                <DrawerHeader>
                  <DrawerTitle>
                    {row.inst_a_name} ↔ {row.inst_b_name}
                  </DrawerTitle>
                </DrawerHeader>
                <div className="px-4 pb-6">
                  <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <Metric label="Strength" value={row.strength_frac_recency} />
                    <Metric label="Jaccard" value={row.jaccard} />
                    <Metric label="Cosine" value={row.cosine} />
                    <Metric label="Raw works" value={row.coauthored_works_raw} />
                  </div>
                  <div className="mb-6">
                    <CollabSparkline inst_a={row.inst_a} inst_b={row.inst_b} months={12} />
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Last 10 joint works and top fields coming soon.
                  </div>
                </div>
              </DrawerContent>
            </Drawer>
          </div>
        </div>
      </div>
    </div>
  );
}

function Metric({ label, value, compact }: { label: string; value: number; compact?: boolean }) {
  const formatted = Number.isFinite(value) ? value.toFixed(3) : "—";
  if (compact) {
    return (
      <div className="min-w-0">
        <div className="text-[11px] leading-4 text-muted-foreground">{label}</div>
        <div className="text-sm font-semibold">{formatted}</div>
      </div>
    );
  }
  return (
    <div className="rounded-md border p-3">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="text-base font-semibold">{formatted}</div>
    </div>
  );
}

function toPath(fullId: string) {
  try {
    const u = new URL(fullId);
    return u.pathname.replace(/^\//, "");
  } catch {
    return fullId;
  }
}