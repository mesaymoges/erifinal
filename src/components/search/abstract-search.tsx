"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Search } from "lucide-react";

type WorkRow = {
  work_id: string;
  title: string;
  pub_date: string | null;
  cited_by_count: number | null;
  journal_name: string | null;
  rank?: number;
};

export default function AbstractSearch() {
  const searchParams = useSearchParams();
  const initialQ = searchParams.get("query") ?? searchParams.get("q") ?? "";
  const [q, setQ] = useState(initialQ);
  const [rows, setRows] = useState<WorkRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!q || q.trim().length < 2) {
      setRows([]);
      setErr(null);
      return;
    }

    const ctrl = new AbortController();
    const url = `/api/works?q=${encodeURIComponent(q)}`;

    const t = setTimeout(async () => {
      setLoading(true);
      setErr(null);
      try {
        const res = await fetch(url, { signal: ctrl.signal, cache: "no-store" });
        const ct = res.headers.get("content-type") || "";
        const text = await res.text();

        if (!ct.includes("application/json")) {
          throw new Error(`Expected JSON, got ${ct}. First bytes: ${text.slice(0, 120)}`);
        }

        const json = JSON.parse(text);

        if (json?.error) {
          setRows([]);
          setErr(json.error + (json.detail ? ` — ${json.detail}` : ""));
        } else {
          setRows(Array.isArray(json?.rows) ? json.rows : []);
        }
      } catch (e: any) {
        if (e.name !== "AbortError") setErr(e?.message || "Search failed");
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q]);

  return (
    <div className="space-y-4">
      {/* Search Box */}
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          setQ(q.trim());
        }}
      >
        <Input
          type="search"
          placeholder="Search Ethiopian works by keywords in abstract..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="h-12"
        />
        <Button type="submit" className="h-12">
          <Search className="h-4 w-4 mr-2" />
          Search
        </Button>
      </form>

      {/* Loading */}
      {loading && (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex flex-col gap-2 rounded-lg bg-white/50 p-3 dark:bg-white/5">
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ))}
        </div>
      )}

      {/* Error */}
      {err && !loading && <div className="text-sm text-destructive">{err}</div>}

      {/* No Results */}
      {!loading && !err && q && rows.length === 0 && (
        <div className="text-sm text-muted-foreground">No results found for “{q}”.</div>
      )}

      {/* Results */}
      {!loading && rows.length > 0 && (
        <ul className="space-y-4">
          {rows.map((row) => (
            <li
              key={row.work_id}
              className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900 shadow-sm"
            >
              <Link
                href={row.work_id}
                target="_blank"
                className="block hover:underline hover:text-blue-600 dark:hover:text-blue-400"
              >
                <h3 className="text-lg font-semibold">{row.title}</h3>
              </Link>
              <div className="mt-1 flex flex-wrap gap-3 text-sm text-muted-foreground">
                {row.pub_date && <span>📅 {new Date(row.pub_date).toLocaleDateString()}</span>}
                {row.journal_name && <span>📚 {row.journal_name}</span>}
                {typeof row.cited_by_count === "number" && <span>🔸 {row.cited_by_count} citations</span>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
