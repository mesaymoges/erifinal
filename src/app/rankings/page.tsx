"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Row = {
  author_id: string;
  display_name: string;
  institution_name?: string | null;
  pubs_raw?: number | null;
  cites_raw?: number | null;
};

const numberFmt = new Intl.NumberFormat();

function openAlexIdToPath(id: string) {
  // https://openalex.org/A123 → A123
  return id.replace(/^https?:\/\/openalex\.org\//i, "");
}

export default function RankingsPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [sort, setSort] = useState<"cites_raw" | "pubs_raw">("cites_raw");

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      setErr(null);
      try {
        const url = `/api/authors/top?limit=500&window=all&sort=${sort}`;
        const res = await fetch(url, { cache: "no-store" });
        if (!res.ok) throw new Error(await res.text());
        const data = (await res.json()) as Row[] | { rows: Row[] };

        const list = Array.isArray(data) ? data : (data as any).rows || [];
        if (alive) setRows(list);
      } catch (e: any) {
        if (alive) setErr(e?.message || "Failed to load");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [sort]);

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-[var(--brand-primary)]">Author Rankings</h1>
          <p className="mt-2 text-muted-foreground">
            Top Ethiopian-affiliated authors by publications or citations (all-time). Updated weekly.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Sort</span>
          <div className="flex overflow-hidden rounded-md border">
            <button
              onClick={() => setSort("cites_raw")}
              className={`px-3 py-1 text-sm ${sort === "cites_raw" ? "bg-accent" : ""}`}
            >
              Citations
            </button>
            <button
              onClick={() => setSort("pubs_raw")}
              className={`px-3 py-1 text-sm ${sort === "pubs_raw" ? "bg-accent" : ""}`}
            >
              Publications
            </button>
          </div>
        </div>
      </div>

      {err && <div className="mt-4 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">{err}</div>}

      <div className="mt-6 overflow-x-auto rounded-xl border">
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
              ? Array.from({ length: 12 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-3 py-2 text-muted-foreground">—</td>
                    <td className="px-3 py-2"><div className="h-4 w-40 rounded bg-muted" /></td>
                    <td className="px-3 py-2"><div className="h-4 w-48 rounded bg-muted" /></td>
                    <td className="px-3 py-2 text-right"><div className="ml-auto h-4 w-12 rounded bg-muted" /></td>
                    <td className="px-3 py-2 text-right"><div className="ml-auto h-4 w-12 rounded bg-muted" /></td>
                  </tr>
                ))
              : rows.map((r, idx) => (
                  <tr key={r.author_id} className="border-t">
                    <td className="px-3 py-2 text-muted-foreground">#{idx + 1}</td>
                    <td className="px-3 py-2">
                      <Link className="underline underline-offset-4" href={`/authors/${openAlexIdToPath(r.author_id)}`}>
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

      <div className="mt-4 text-xs text-muted-foreground">
        Scope: papers with ≥1 Ethiopian-affiliated author. Institution shown is the author’s most common ET affiliation.
      </div>
    </div>
  );
}
