// src/app/api/authors/top/route.ts
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";
export const revalidate = 3600; // hourly cache on the API level

type Win = "all" | "24m";
type Sort = "cites" | "pubs";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);

    const limit = Math.min(parseInt(searchParams.get("limit") || "10", 10), 500);
    const windowParam = (searchParams.get("window") || "all").toLowerCase() as Win;
    const sortParamRaw = (searchParams.get("sort") || "").toLowerCase();
    const sortParam: Sort = sortParamRaw === "pubs" ? "pubs" : "cites";

    const url = process.env.SUPABASE_URL;
    const key =
      process.env.SUPABASE_SERVICE_ROLE ||
      process.env.SUPABASE_ANON_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!url || !key) {
      return NextResponse.json({ error: "Supabase env missing" }, { status: 500 });
    }

    const supabase = createClient(url, key, { auth: { persistSession: false } });

    const is24m = windowParam === "24m";
    const view = is24m ? "author_rank_24m" : "author_rank_alltime";
    const sortCol =
      is24m
        ? (sortParam === "pubs" ? "pubs_24m" : "cites_24m")
        : (sortParam === "pubs" ? "pubs_raw" : "cites_raw");

    const { data: rows, error } = await supabase
      .from(view)
      .select("*")
      .order(sortCol as any, { ascending: false, nullsFirst: false })
      .limit(limit);

    if (error) throw error;

    const list = (rows || []) as any[];
    const authorIds = Array.from(new Set(list.map(r => r.author_id).filter(Boolean)));

    let orcidMap: Record<string, string | null> = {};
    if (authorIds.length) {
      const { data: prof, error: profErr } = await supabase
        .from("author_et_profile")
        .select("author_id, orcid")
        .in("author_id", authorIds);

      if (!profErr && Array.isArray(prof)) {
        orcidMap = Object.fromEntries(prof.map(p => [p.author_id, p.orcid ?? null]));
      }
    }

    const normalized = list.map((r) => ({
      author_id: r.author_id,
      display_name: r.display_name,
      institution_name: r.institution_name ?? null,
      orcid: orcidMap[r.author_id] ?? null,
      pubs: Number(is24m ? r.pubs_24m ?? 0 : r.pubs_raw ?? 0),
      cites: Number(is24m ? r.cites_24m ?? 0 : r.cites_raw ?? 0),
    }));

    return NextResponse.json(normalized, { 
      status: 200,
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=7200"
      }
    });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Server error" }, { status: 500 });
  }
}