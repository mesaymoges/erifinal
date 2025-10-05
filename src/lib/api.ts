// Default to internal Next.js API routes when no external base is provided
const API = (() => {
  const envBase = process.env.NEXT_PUBLIC_API_BASE;
  if (envBase) return envBase; // allow explicit override (must be absolute)

  // On the server, Node fetch requires an absolute URL
  if (typeof window === "undefined") {
    const site =
      process.env.NEXT_PUBLIC_SITE_URL ||
      (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined);
    return site ? `${site}/api` : "http://localhost:3000/api";
  }

  // In the browser, a relative base is fine
  return "/api";
})();

export type WeeklyWork = {
  openalex_id: string;
  title: string;
  abstract_text?: string;
  publication_date: string; // YYYY-MM-DD
  host_venue?: string;
  is_oa?: boolean;
  cited_by_count?: number;
};

export type TopAuthor = {
  author_id: string;
  display_name: string;
  fractional_works?: number;
  weighted_citations?: number;
  composite_score?: number;
};

export type FeaturedStory = {
  openalex_id: string;
  headline: string;
  summary_public?: string;
  lang?: string;
};

export type UniversityRanking = {
  institution_id: string;
  display_name: string;
  fractional_works_7d: number;
  raw_works_7d: number;
  weekly_rank: number;
};

export type WorkDetail = WeeklyWork & {
  doi?: string | null;
  publication_year?: number;
  is_retracted?: boolean;
  concepts?: Array<{ id: string; display_name: string }>;
  raw_json?: Record<string, any>;
};

export async function getWeeklyFeed(page = 1, pageSize = 24): Promise<WeeklyWork[]> {
  const r = await fetch(`${API}/weekly-feed?page=${page}&page_size=${pageSize}`, {
    cache: "no-store",
  });
  if (!r.ok) throw new Error("weekly-feed");
  return r.json();
}

export async function getTopAuthors(limit = 6): Promise<TopAuthor[]> {
  const r = await fetch(`${API}/authors/top?limit=${limit}`, { cache: "no-store" });
  if (!r.ok) throw new Error("authors-top");
  return r.json();
}

export async function getFeaturedStories(limit = 8): Promise<FeaturedStory[]> {
  const r = await fetch(`${API}/stories/featured?limit=${limit}`, { cache: "no-store" });
  if (!r.ok) throw new Error("stories-featured");
  return r.json();
}

export async function getUniversityRankings(limit = 50, page = 1): Promise<UniversityRanking[]> {
  const r = await fetch(`${API}/rankings/universities?page=${page}&page_size=${limit}`, { cache: "no-store" });
  if (!r.ok) throw new Error("universities-rankings");
  return r.json();
}

export async function getUniversityWeekly(institutionId: string, page = 1, pageSize = 24): Promise<WeeklyWork[]> {
  const r = await fetch(
    `${API}/universities/${encodeURIComponent(institutionId)}/weekly?page=${page}&page_size=${pageSize}`,
    { cache: "no-store" }
  );
  if (!r.ok) throw new Error("university-weekly");
  return r.json();
}

export async function getWorkDetail(openalexId: string): Promise<WorkDetail> {
  const r = await fetch(`${API}/works/${encodeURIComponent(openalexId)}`, { cache: "no-store" });
  if (!r.ok) throw new Error("work-detail");
  return r.json();
}

export function openAlexIdToPath(id: string) {
  // Use full OpenAlex URL as the id segment (URL-encoded) to preserve uniqueness
  return encodeURIComponent(id);
}

// New: Top experts by total publications across fields
export type TopExpertByPublications = {
  field: string;
  author_id: string;
  display_name: string | null;
  publications: number;
};

export async function getTopExpertsByPublications(limit = 5): Promise<TopExpertByPublications[]> {
  const r = await fetch(`${API}/authors/top-by-publications?limit=${limit}`, { cache: "no-store" });
  if (!r.ok) throw new Error("authors-top-by-publications");
  return r.json();
}

// Expose effective API base for debugging (dev-only UI can import this)
export const getApiBase = () => API;