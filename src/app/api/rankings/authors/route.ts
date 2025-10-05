// src/app/rankings/authors/route.ts
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";
export const revalidate = 3600;

type RankRow = {
  author_id: string;
  display_name: string;
  pubs_raw: number | null;
  cites_raw: number | null;
};

type ProfileRow = {
  author_id: string;
  institution_id: string | null;
  institution_name: string | null;
};

export async function GET(req: NextRequest) {
  try {
    const url = process.env.SUPABASE_URL;
    const key =
      process.env.SUPABASE_SERVICE_ROLE ||
      process.env.SUPABASE_ANON_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!url || !key) {
      return NextResponse.json({ error: "Missing SUPABASE_URL or key" }, { status: 500 });
    }

    const supabase = createClient(url, key, { auth: { persistSession: false } });

    const { searchParams } = new URL(req.url);
    const windowParam = (searchParams.get("window") || "all").toLowerCase();
    const sortParam = (searchParams.get("sort") || "cites_raw").toLowerCase();
    const limit = Math.min(Number(searchParams.get("limit") || "10"), 500);

    // We only have all-time right now
    const sort = sortParam === "pubs_raw" ? "pubs_raw" : "cites_raw";

    // 1) Get base ranks (columns we *know* exist)
    const { data: base, error: e1 } = await supabase
      .from("author_rank_alltime")
      .select("author_id, display_name, pubs_raw, cites_raw")
      .order(sort as any, { ascending: false, nullsFirst: false })
      .limit(limit);

    if (e1) {
      return NextResponse.json({ error: e1.message }, { status: 500 });
    }

    const rows: RankRow[] = base || [];
    if (!rows.length) return NextResponse.json([], { status: 200 });

    // 2) Try to enrich with institution from author_et_profile (if present)
    let merged = rows.map(r => ({
      ...r,
      institution_id: null as string | null,
      institution_name: null as string | null,
    }));

    try {
      const ids = rows.map(r => r.author_id);
      const { data: prof, error: e2 } = await supabase
        .from("author_et_profile")
        .select("author_id, institution_id, institution_name")
        .in("author_id", ids);

      if (!e2 && prof && prof.length) {
        const byId = new Map<string, ProfileRow>();
        prof.forEach(p => byId.set(p.author_id, p));
        merged = merged.map(r => {
          const p = byId.get(r.author_id);
          return p ? { ...r, ...p } : r;
        });
      }
    } catch {
      // ignore if profile view not available
    }

    return NextResponse.json(merged, { status: 200 });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Internal error" }, { status: 500 });
  }
}
