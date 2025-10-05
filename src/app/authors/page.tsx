// src/app/rankings/authors/page.tsx
import Link from "next/link";
import { headers } from "next/headers";
import { HelpCircle } from "lucide-react";

export const revalidate = 3600; // cache the page for an hour

type Row = {
  author_id: string;
  display_name: string;
  institution_name?: string | null;
  orcid?: string | null;
  // Either all-time or 24m values will be sent back depending on "window" + "sort"
  pubs_raw?: number | null;
  cites_raw?: number | null;
  pubs_24m?: number | null;
  cites_24m?: number | null;
};

const nf = new Intl.NumberFormat();

function metricKey(win: "all" | "24m", sort: "cites" | "pubs") {
  if (win === "24m") return sort === "cites" ? "cites_24m" : "pubs_24m";
  return sort === "cites" ? "cites_raw" : "pubs_raw";
}

function orcidHref(orcid?: string | null) {
  if (!orcid) return null;
  const id = orcid.replace(/^https?:\/\/orcid\.org\//i, "");
  return `https://orcid.org/${id}`;
}

export default async function RankingsPage({
  searchParams,
}: {
  searchParams?: { window?: string; sort?: string };
}) {
  const win = (searchParams?.window === "24m" ? "24m" : "all") as "all" | "24m";
  const sort = (searchParams?.sort === "pubs" ? "pubs" : "cites") as "cites" | "pubs";
  const mKey = metricKey(win, sort);

  // Build an absolute URL to the API so it works on server
  const hdrs = headers();
  const host = hdrs.get("host") || "localhost:3000";
  const proto = process.env.VERCEL ? "https" : "http";
  const base = `${proto}://${host}`;
  const apiUrl = `${base}/api/authors/top?limit=500&window=${win}&sort=${mKey}`;

  let rows: Row[] = [];
  let errorMsg: string | null = null;

  try {
    const res = await fetch(apiUrl, { cache: "no-store" });
    if (!res.ok) {
      errorMsg = `Failed to load leaderboard (${res.status})`;
    } else {
      const json = await res.json();
      if (Array.isArray(json)) rows = json as Row[];
      else errorMsg = "Unexpected response";
    }
  } catch (e: any) {
    errorMsg = e?.message || "Network error";
  }

  // Simple tab UI via links (no client JS required)
  const tabLink = (w: "all" | "24m", s: "cites" | "pubs") =>
    `/rankings/authors?window=${w}&sort=${s}`;

  const title =
    win === "24m"
      ? sort === "cites"
        ? "Top Authors — Citations (Last 24 months)"
        : "Top Authors — Publications (Last 24 months)"
      : sort === "cites"
      ? "Top Authors — Citations (All-time)"
      : "Top Authors — Publications (All-time)";

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-[var(--brand-primary)]">
            {title}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Rankings are computed from OpenAlex data (2015 → today). Updated weekly.{" "}
            <Link href="/methodology" className="underline underline-offset-4">
              Methodology
            </Link>
          </p>
        </div>
        <div className="hidden sm:flex items-center gap-2 text-sm text-muted-foreground">
          <HelpCircle className="h-4 w-4" />
          <span>Click author name to open ORCID (when available).</span>
        </div>
      </div>

      {/* Controls (links that change URL search params) */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Window</span>
          <div className="inline-flex rounded-md border bg-card">
            <Link
              href={tabLink("all", sort)}
              className={`px-3 py-1.5 text-sm ${
                win === "all" ? "bg-accent text-accent-foreground" : "hover:bg-muted"
              }`}
            >
              All-time
            </Link>
            <Link
              href={tabLink("24m", sort)}
              className={`px-3 py-1.5 text-sm ${
                win === "24m" ? "bg-accent text-accent-foreground" : "hover:bg-muted"
              }`}
            >
              Last 24m
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Sort by</span>
          <div className="inline-flex rounded-md border bg-card">
            <Link
              href={tabLink(win, "cites")}
              className={`px-3 py-1.5 text-sm ${
                sort === "cites" ? "bg-accent text-accent-foreground" : "hover:bg-muted"
              }`}
            >
              Citations
            </Link>
            <Link
              href={tabLink(win, "pubs")}
              className={`px-3 py-1.5 text-sm ${
                sort === "pubs" ? "bg-accent text-accent-foreground" : "hover:bg-muted"
              }`}
            >
              Publications
            </Link>
          </div>
        </div>
      </div>

      {/* Error state */}
      {errorMsg ? (
        <div className="rounded-md border border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive">
          {errorMsg}
        </div>
      ) : null}

      {/* Table */}
      <div className="mt-4 overflow-x-auto rounded-xl border">
        <table className="min-w-full text-sm">
          <thead className="bg-muted/50">
            <tr>
              <th className="px-3 py-2 text-left">#</th>
              <th className="px-3 py-2 text-left">Author</th>
              <th className="px-3 py-2 text-left">Institution</th>
              <th className="px-3 py-2 text-right">
                {win === "24m"
                  ? sort === "cites"
                    ? "Citations (24m)"
                    : "Publications (24m)"
                  : sort === "cites"
                  ? "Citations (all)"
                  : "Publications (all)"}
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => {
              const metric =
                (win === "24m"
                  ? sort === "cites"
                    ? r.cites_24m
                    : r.pubs_24m
                  : sort === "cites"
                  ? r.cites_raw
                  : r.pubs_raw) ?? 0;

              const orcidUrl = orcidHref(r.orcid);
              const authorPath = `/authors/${(r.author_id || "").split("/").pop() || ""}`;

              return (
                <tr key={`${r.author_id}-${i}`} className="border-t">
                  <td className="px-3 py-2 text-muted-foreground tabular-nums">#{i + 1}</td>
                  <td className="px-3 py-2">
                    {orcidUrl ? (
                      <a
                        href={orcidUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium underline underline-offset-4"
                        title="Open ORCID profile"
                      >
                        {r.display_name}
                      </a>
                    ) : (
                      <Link href={authorPath} className="font-medium underline underline-offset-4">
                        {r.display_name}
                      </Link>
                    )}
                  </td>
                  <td className="px-3 py-2 text-muted-foreground">
                    {r.institution_name || "—"}
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums">
                    {nf.format(Math.round(metric))}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Small footnote */}
      <p className="mt-4 text-xs text-muted-foreground">
        All counts are unique; author credit includes only papers where the author lists an Ethiopian affiliation.
      </p>
    </div>
  );
}
