import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/supabaseServer";

export const revalidate = 3600; // 1h revalidate; MVs refresh weekly

const SORT_WHITELIST = new Set(["pubs_raw", "pubs_fractional", "cites_raw", "cites_fractional"]);

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);

  const q = (searchParams.get("q") || "").trim() || null;
  const sortParam = (searchParams.get("sort") || "cites_raw").trim();
  const sort = SORT_WHITELIST.has(sortParam) ? sortParam : "cites_raw";

  const limitRaw = Number(searchParams.get("limit") || 50);
  const limit = Number.isFinite(limitRaw) ? Math.max(1, Math.min(200, Math.floor(limitRaw))) : 50;

  const offsetRaw = Number(searchParams.get("offset") || 0);
  const offset = Number.isFinite(offsetRaw) ? Math.max(0, Math.floor(offsetRaw)) : 0;

  try {
    const supabase = createSupabaseServer();

    let query = supabase
      .from("university_pub_cite_alltime")
      .select(
        "institution_id, display_name, pubs_raw, pubs_fractional, cites_raw, cites_fractional",
      );

    if (q) {
      query = query.ilike("display_name", `%${q}%`);
    }

    // Order by selected metric descending
    query = query.order(sort as any, { ascending: false, nullsFirst: false });

    // Pagination via range (inclusive end)
    const from = offset;
    const to = offset + limit - 1;
    query = query.range(from, to);

    const { data, error } = await query;

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data ?? [], { status: 200 });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Internal error" }, { status: 500 });
  }
}