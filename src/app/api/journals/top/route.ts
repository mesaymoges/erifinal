import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE!
);

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const window = searchParams.get("window") ?? "all";
  const limit = parseInt(searchParams.get("limit") ?? "10", 10);
  const year = searchParams.get("year");
  const month = searchParams.get("month");

  let table = "journal_rank_alltime";

  if (window === "yearly") table = "journal_rank_yearly";
  if (window === "monthly") table = "journal_rank_monthly";

  let query = supabase.from(table).select("*");

  if (window === "yearly" && year) {
    query = query.eq("publication_year", parseInt(year, 10));
  }

  if (window === "monthly" && month) {
    query = query.eq("pub_month", month);
  }

  const { data, error } = await query
    .order("total_pubs", { ascending: false })
    .limit(limit);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}
