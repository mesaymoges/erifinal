import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE!
);

/**
 * GET /api/collab/pairs?window=all|12m|30d&limit=10
 * Returns top-cited Ethiopian-affiliated works (articles).
 */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const window = (searchParams.get("window") ?? "all").toLowerCase();
  const limit = Math.max(1, Math.min(parseInt(searchParams.get("limit") ?? "20", 10), 2000));

  const table =
    window === "12m" ? "article_rank_12m" :
    window === "30d" ? "article_rank_30d" :
    "article_rank_alltime";

  const { data, error } = await supabase
    .from(table)
    .select("*")
    .order("cited_by_count", { ascending: false })
    .limit(limit);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json(data ?? []);
}
