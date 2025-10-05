"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { openAlexIdToPath } from "@/lib/api";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

type Row = {
  author_id: string;
  display_name: string;
  institution_id: string | null;
  institution_name: string | null;
  pubs_raw: number | null;
  cites_raw: number | null;
};

type SortOpt = "cites" | "pubs";

const numberFmt = new Intl.NumberFormat();

export default function RankingsClient() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState<SortOpt>("cites");

  const query = useMemo(() => {
    const sortParam = sort === "cites" ? "cites_raw" : "pubs_raw";
    return `/api/rankings/authors?limit=500&window=all&sort=${sortParam}`;
  }, [sort]);

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      try {
        const res = await fetch(query, { cache: "no-store" });
        const data = (await res.json()) as Row[];
        if (alive) setRows(data || []);
      } catch {
        if (alive) setRows([]);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [query]);

  return (
    <div>
      <div className="mb-4 flex items-center gap-3">
        <span className="text-sm text-muted-foreground">Sort</span>
        <ToggleGroup type="single" value={sort} onValueChange={(v) => v && setSort(v as SortOpt)}>
          <ToggleGroupItem value="cites" className="px-3">Citations</ToggleGroupItem>
          <ToggleGroupItem value="pubs" className="px-3">Publications</ToggleGroupItem>
        </ToggleGroup>
      </div>

      <div className="overflow-x-auto rounded-xl border">
        <table className="min-w-full text-sm">
          <thead className="bg-muted/50">
            <tr>
              <th className="px-3 py-2 text-left">#</th>
              <th className="px-3 py-2 text-left">Author</th>
              <th className="px-3 py-2 text-left">Institution</th>
              <th className="px-3 py-2 text-right">Publications</th>
              <th className="px-3 py-2 text-right">Citations</th>
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array.from({ length: 20 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-3 py-2"> </td>
                    <td className="px-3 py-2"> </td>
                    <td className="px-3 py-2"> </td>
                    <td className="px-3 py-2 text-right"> </td>
                    <td className="px-3 py-2 text-right"> </td>
                  </tr>
                ))
              : rows.map((r, i) => (
                  <tr key={r.author_id} className="border-t">
                    <td className="px-3 py-2">{i + 1}</td>
                    <td className="px-3 py-2">
                      <Link href={`/authors/${openAlexIdToPath(r.author_id)}`} className="underline underline-offset-4">
                        {r.display_name}
                      </Link>
                    </td>
                    <td className="px-3 py-2">{r.institution_name || "—"}</td>
                    <td className="px-3 py-2 text-right">{numberFmt.format(r.pubs_raw ?? 0)}</td>
                    <td className="px-3 py-2 text-right">{numberFmt.format(r.cites_raw ?? 0)}</td>
                  </tr>
                ))}
          </tbody>
        </table>
      </div>

      <p className="mt-3 text-xs text-muted-foreground">
        Methodology: unique authors affiliated with Ethiopian institutions. All-time totals shown; refreshed weekly. Institution shown is the author’s most recent ET affiliation seen in the corpus.
      </p>
    </div>
  );
}
