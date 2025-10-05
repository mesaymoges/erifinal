"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { openAlexIdToPath } from "@/lib/api";
import { UniLogo } from "@/components/ui/uni-logo";
import { Star } from "lucide-react";

type Institution = { display_name?: string | null; country_code?: string | null };
type Authorship = { author?: { display_name?: string | null } | null; institutions?: Institution[] | null };
type WeeklyFeaturedWork = {
  openalex_id: string;
  title: string;
  publication_date: string;
  host_venue?: string;
  is_oa?: boolean;
  cover_url?: string;
  institution_name?: string | null;
  institution_id?: string | null;
  authorships?: Authorship[] | null;
};

export const FeaturedWorks = ({ embedded = false }: { embedded?: boolean }) => {
  const [items, setItems] = useState<WeeklyFeaturedWork[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const skeletons = useMemo(() => Array.from({ length: 5 }), []);

  useEffect(() => {
    let active = true;
    const token = typeof window !== "undefined" ? localStorage.getItem("bearer_token") : null;

    async function run() {
      try {
        setLoading(true);
        setError(null);
        // Fetch from weekly-feed to align with Explore Works logic
        const res = await fetch(`/api/weekly-feed?page=1&page_size=5`, {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
          cache: "no-store",
        });
        if (!res.ok) throw new Error(`weekly-feed ${res.status}`);
        const data = (await res.json()) as { items?: WeeklyFeaturedWork[] };
        if (active) setItems(Array.isArray(data?.items) ? data.items : []);
      } catch (e: any) {
        if (active) setError(e?.message || "Failed to load featured works");
      } finally {
        if (active) setLoading(false);
      }
    }

    run();
    return () => {
      active = false;
    };
  }, []);

  // Attempt cover generation for items missing cover_url
  useEffect(() => {
    if (!items || items.length === 0) return;
    let cancelled = false;

    (async () => {
      const token = typeof window !== "undefined" ? localStorage.getItem("bearer_token") : null;
      const updated = await Promise.all(
        items.map(async (w) => {
          if (w.cover_url) return w;
          try {
            const id = encodeURIComponent(w.openalex_id);
            const r = await fetch(`/api/cover/${id}`, {
              headers: token ? { Authorization: `Bearer ${token}` } : undefined,
              cache: "no-store",
            });
            if (!r.ok) return w;
            const j = (await r.json()) as { url?: string };
            if (j?.url) {
              return { ...w, cover_url: j.url };
            }
          } catch {}
          return w;
        })
      );
      if (!cancelled) setItems(updated);
    })();

    return () => {
      cancelled = true;
    };
  }, [items]);

  if (embedded) {
    return (
      <div>
        {error ? (
          <div className="mt-6 text-sm text-destructive">Failed to load featured works. Try again later.</div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {loading || !items ? (
              skeletons.map((_, i) => (
                <div key={i} className="h-64 animate-pulse rounded-md bg-muted" />
              ))
            ) : items.length === 0 ? (
              <div className="col-span-full rounded-md border p-6 text-center text-sm text-muted-foreground">No items this week.</div>
            ) : (
              items.map((w) => {
                const authors = (w.authorships || []) as Authorship[];
                const hasET = authors.some((a) => (a.institutions || [])?.some((i) => i?.country_code === "ET"));
                const hasNonET = authors.some((a) => (a.institutions || [])?.some((i) => i?.country_code && i.country_code !== "ET"));
                const isInternational = hasET && hasNonET;

                const authorLine = authors
                  .map((a) => {
                    const name = a?.author?.display_name || "Unknown";
                    const etInst = (a.institutions || []).find((i) => i?.country_code === "ET");
                    const uni = etInst?.display_name || null;
                    return { name, uni, isET: !!etInst };
                  })
                  .slice(0, 3);

                return (
                  <Link key={w.openalex_id} href={`/works/${openAlexIdToPath(w.openalex_id)}`}>
                    <Card className="h-full overflow-hidden">
                      <div className="aspect-[16/9] w-full overflow-hidden bg-muted">
                        {w.cover_url ? (
                          <img src={w.cover_url} alt={`Cover image for: ${w.title}`} className="h-full w-full object-cover" />
                        ) : (
                          <div className="h-full w-full animate-pulse bg-muted" />
                        )}
                      </div>
                      <CardHeader>
                        <div className="flex items-start justify-between gap-2">
                          <CardTitle className="text-base break-words">{w.title}</CardTitle>
                          {isInternational ? <Star className="mt-0.5 size-4 shrink-0 text-amber-500" title="International collaboration" /> : null}
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        <div className="text-sm text-muted-foreground">
                          {new Date(w.publication_date).toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" })}
                          {w.host_venue ? ` • ${w.host_venue}` : ""}
                        </div>

                        {authorLine.length > 0 ? (
                          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                            {authorLine.map((a, idx) => (
                              <span key={idx} className="inline-flex items-center gap-1">
                                <span className={a.isET ? "font-semibold" : undefined}>{a.name}</span>
                                {a.uni ? (
                                  <span className="inline-flex items-center gap-1 text-muted-foreground">
                                    <UniLogo name={a.uni} size={14} />
                                    <span className="truncate">{a.uni}</span>
                                  </span>
                                ) : null}
                                {idx < authorLine.length - 1 ? <span className="text-muted-foreground">,</span> : null}
                              </span>
                            ))}
                          </div>
                        ) : null}

                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          {w.is_oa ? <Badge variant="secondary" className="bg-[var(--oa)]/10 text-[var(--oa)]">OA</Badge> : null}
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                );
              })
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <section className="mx-auto max-w-6xl px-6 py-12">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">Featured Works</h2>
        <Link href="/works" className="text-sm underline">View all</Link>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">Selected weekly from recent Ethiopian research activity; covers are generated and cached for the week.</p>
      {error ? (
        <div className="mt-6 text-sm text-destructive">Failed to load featured works. Try again later.</div>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {loading || !items ? (
            skeletons.map((_, i) => (
              <div key={i} className="h-64 animate-pulse rounded-md bg-muted" />
            ))
          ) : items.length === 0 ? (
            <div className="col-span-full rounded-md border p-6 text-center text-sm text-muted-foreground">No items this week.</div>
          ) : (
            items.map((w) => {
              const authors = (w.authorships || []) as Authorship[];
              const hasET = authors.some((a) => (a.institutions || [])?.some((i) => i?.country_code === "ET"));
              const hasNonET = authors.some((a) => (a.institutions || [])?.some((i) => i?.country_code && i.country_code !== "ET"));
              const isInternational = hasET && hasNonET;

              const authorLine = authors
                .map((a) => {
                  const name = a?.author?.display_name || "Unknown";
                  const etInst = (a.institutions || []).find((i) => i?.country_code === "ET");
                  const uni = etInst?.display_name || null;
                  return { name, uni, isET: !!etInst };
                })
                .slice(0, 3);

              return (
                <Link key={w.openalex_id} href={`/works/${openAlexIdToPath(w.openalex_id)}`}>
                  <Card className="h-full overflow-hidden">
                    <div className="aspect-[16/9] w-full overflow-hidden bg-muted">
                      {w.cover_url ? (
                        <img src={w.cover_url} alt={`Cover image for: ${w.title}`} className="h-full w-full object-cover" />
                      ) : (
                        <div className="h-full w-full animate-pulse bg-muted" />
                      )}
                    </div>
                    <CardHeader>
                      <div className="flex items-start justify-between gap-2">
                        <CardTitle className="text-base break-words">{w.title}</CardTitle>
                        {isInternational ? <Star className="mt-0.5 size-4 shrink-0 text-amber-500" title="International collaboration" /> : null}
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <div className="text-sm text-muted-foreground">
                        {new Date(w.publication_date).toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" })}
                        {w.host_venue ? ` • ${w.host_venue}` : ""}
                      </div>

                      {authorLine.length > 0 ? (
                        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                          {authorLine.map((a, idx) => (
                            <span key={idx} className="inline-flex items-center gap-1">
                              <span className={a.isET ? "font-semibold" : undefined}>{a.name}</span>
                              {a.uni ? (
                                <span className="inline-flex items-center gap-1 text-muted-foreground">
                                  <UniLogo name={a.uni} size={14} />
                                  <span className="truncate">{a.uni}</span>
                                </span>
                              ) : null}
                              {idx < authorLine.length - 1 ? <span className="text-muted-foreground">,</span> : null}
                            </span>
                          ))}
                        </div>
                      ) : null}

                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        {w.is_oa ? <Badge variant="secondary" className="bg-[var(--oa)]/10 text-[var(--oa)]">OA</Badge> : null}
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })
          )}
        </div>
      )}
    </section>
  );
};