import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE!
);

/**
 * Query university rankings
 * ?window=all|30d|7d
 * ?sort=pubs|cites|intl|local|authors
 * ?limit=10
 */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);

  const window = searchParams.get("window") ?? "all";
  const sort = searchParams.get("sort") ?? "pubs";
  const limit = parseInt(searchParams.get("limit") ?? "10", 10);

  // Map window to the correct MV view
  const view =
    window === "30d"
      ? "inst_rankings_30d"
      : window === "7d"
      ? "inst_rankings_7d"
      : "inst_rankings_alltime";

  // Map sort parameter to column name
  const sortCol =
    sort === "cites"
      ? "rank_cites"
      : sort === "intl"
      ? "rank_intl_collab"
      : sort === "local"
      ? "rank_local_collab"
      : sort === "authors"
      ? "rank_avg_authors"
      : "rank_pubs";

  // Build SQL query dynamically
  const { data, error } = await supabase
    .from(view)
    .select(
      `
      institution_id,
      institution_name,
      pubs_raw,
      cites_raw,
      intl_collab_pubs,
      local_collab_pubs,
      avg_authors,
      rank_pubs,
      rank_cites,
      rank_intl_collab,
      rank_local_collab,
      rank_avg_authors
      `
    )
    .order(sortCol as any, { ascending: true }) // rank 1 = best
    .limit(limit);

  if (error) {
    console.error("University rankings API error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}
