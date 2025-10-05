"use client";

import useSWR from "swr";
import { useMemo, useState } from "react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { CollabSparkline } from "./CollabSparkline";
import { PairRow, TopMoverItem } from "@/types/collab";
import { openAlexIdToPath } from "@/lib/api";
import Link from "next/link";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

function ccToFlag(cc?: string | null) {
  if (!cc) return "";
  const code = cc.toUpperCase();
  // Map A-Z to regional indicator symbols
  return code.replace(/./g, (c) => String.fromCodePoint(127397 + c.charCodeAt(0)));
}

export function CollabTable() {
  const [category, setCategory] = useState<"ET-ET" | "ET-INT">("ET-ET");
  const [sort, setSort] = useState<"strength" | "jaccard" | "cosine" | "raw">("strength");
  const [search, setSearch] = useState("");
  const [windowK, setWindowK] = useState<"24m" | "30d">("24m");

  const { data, isLoading } = useSWR<{ items: PairRow[] }>(
    `/api/collab/pairs?category=${category}&sort=${sort}&limit=50&offset=0&window=${windowK}`,
    fetcher,
    { revalidateOnFocus: false, refreshInterval: 20 * 60 * 1000 }
  );

  const { data: hero } = useSWR<{ items: TopMoverItem[] }>(
    `/api/collab/top-movers?category=${category}&limit=1`,
    fetcher,
    { revalidateOnFocus: false, refreshInterval: 20 * 60 * 1000 }
  );

  const items = useMemo(() => {
    const all = data?.items ?? [];
    if (!search.trim()) return all;
    const q = search.toLowerCase();
    return all.filter(
      (r) => r.inst_a_name.toLowerCase().includes(q) || r.inst_b_name.toLowerCase().includes(q)
    );
  }, [data?.items, search]);

  return (
    <div className="space-y-6">
      {/* Hero */}
      <Card className="p-4">
        <div className="text-sm text-muted-foreground">Collaboration of the Month</div>
        {hero?.items?.[0] ? (
          <div className="mt-1 flex flex-wrap items-baseline gap-2 text-lg">
            <span>
              <Link href={`/institutions/${openAlexIdToPath(hero.items[0].inst_a)}`} className="underline">
                {hero.items[0].inst_a_name}
              </Link>
            </span>
            <span className="text-muted-foreground">↔</span>
            <span>
              <Link href={`/institutions/${openAlexIdToPath(hero.items[0].inst_b)}`} className="underline">
                {hero.items[0].inst_b_name}
              </Link>
            </span>
            <span className="ml-2 rounded-full bg-emerald-50 px-2 py-0.5 text-xs text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300">
              Δ {(hero.items[0].delta ?? 0).toFixed(3)} {hero.items[0].pct != null ? `(${(hero.items[0].pct * 100).toFixed(0)}%)` : ""}
            </span>
          </div>
        ) : (
          <div className="mt-2 h-6 w-1/2 animate-pulse rounded bg-muted" />
        )}
      </Card>

      {/* Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs value={category} onValueChange={(v) => setCategory(v as any)} className="w-full sm:w-auto">
          <TabsList>
            <TabsTrigger value="ET-ET">ET–ET</TabsTrigger>
            <TabsTrigger value="ET-INT">Ethiopia–International</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:justify-end">
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Sort</span>
            <Select value={sort} onValueChange={(v) => setSort(v as any)}>
              <SelectTrigger className="w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="strength">Strength</SelectItem>
                <SelectItem value="jaccard">Jaccard</SelectItem>
                <SelectItem value="cosine">Cosine</SelectItem>
                <SelectItem value="raw">Raw</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Window</span>
            <Select value={windowK} onValueChange={(v) => setWindowK(v as any)}>
              <SelectTrigger className="w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="24m">24 months</SelectItem>
                <SelectItem value="30d" disabled>30 days (soon)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Input
            placeholder="Search institutions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="sm:w-60"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-muted-foreground">
              <th className="py-2 pr-3">#</th>
              <th className="py-2 pr-3">Institution A</th>
              <th className="py-2 pr-3">Institution B</th>
              <th className="py-2 pr-3">Strength</th>
              <th className="py-2 pr-3">Jaccard</th>
              <th className="py-2 pr-3">Cosine</th>
              <th className="py-2 pr-3">Raw</th>
              <th className="py-2 pr-3">Trend</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              Array.from({ length: 8 }).map((_, i) => (
                <tr key={i} className="border-b">
                  <td className="py-2 pr-3"><div className="h-4 w-6 animate-pulse rounded bg-muted" /></td>
                  <td className="py-2 pr-3"><div className="h-4 w-48 animate-pulse rounded bg-muted" /></td>
                  <td className="py-2 pr-3"><div className="h-4 w-48 animate-pulse rounded bg-muted" /></td>
                  <td className="py-2 pr-3"><div className="h-4 w-16 animate-pulse rounded bg-muted" /></td>
                  <td className="py-2 pr-3"><div className="h-4 w-16 animate-pulse rounded bg-muted" /></td>
                  <td className="py-2 pr-3"><div className="h-4 w-16 animate-pulse rounded bg-muted" /></td>
                  <td className="py-2 pr-3"><div className="h-4 w-12 animate-pulse rounded bg-muted" /></td>
                  <td className="py-2 pr-3"><div className="h-6 w-24 animate-pulse rounded bg-muted" /></td>
                </tr>
              ))
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-6 text-center text-muted-foreground">No collaboration pairs found.</td>
              </tr>
            ) : (
              items.map((r, idx) => (
                <tr key={`${r.inst_a}-${r.inst_b}`} className="border-b">
                  <td className="py-2 pr-3">{idx + 1}</td>
                  <td className="py-2 pr-3">
                    <Link href={`/institutions/${openAlexIdToPath(r.inst_a)}`} className="hover:underline">
                      <span className="mr-1">{ccToFlag(r.inst_a_cc)}</span>
                      {r.inst_a_name}
                    </Link>
                  </td>
                  <td className="py-2 pr-3">
                    <Link href={`/institutions/${openAlexIdToPath(r.inst_b)}`} className="hover:underline">
                      <span className="mr-1">{ccToFlag(r.inst_b_cc)}</span>
                      {r.inst_b_name}
                    </Link>
                  </td>
                  <td className="py-2 pr-3 tabular-nums">{r.strength_frac_recency?.toFixed(3)}</td>
                  <td className="py-2 pr-3 tabular-nums">{r.jaccard != null ? r.jaccard.toFixed(3) : "—"}</td>
                  <td className="py-2 pr-3 tabular-nums">{r.cosine != null ? r.cosine.toFixed(3) : "—"}</td>
                  <td className="py-2 pr-3 tabular-nums">{r.coauthored_works_raw}</td>
                  <td className="py-2 pr-3"><CollabSparkline instA={r.inst_a} instB={r.inst_b} months={12} /></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}