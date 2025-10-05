import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";
export const revalidate = 3600; // 1 hour cache

export async function GET() {
  const url = process.env.SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    return NextResponse.json({ error: "Missing SUPABASE_URL or key" }, { status: 500 });
  }

  const supabase = createClient(url, key, { auth: { persistSession: false } });

  let { data, error } = await supabase
    .from("metrics_counts_view")
    .select("*")
    .limit(1)
    .maybeSingle();

  if (!data) {
    const fb = await supabase.from("metrics_counts").select("*").limit(1).maybeSingle();
    data = fb.data as any;
    error = fb.error as any;
  }

  if (error || !data) {
    return NextResponse.json({ error: error?.message || "No metrics" }, { status: 500 });
  }

  const resp = {
    papers_et: Number(data.papers_et ?? 0),
    institutions_et: Number(data.institutions_et ?? 0),
    institutions_non_et_incl_unknown: Number(data.institutions_non_et_incl_unknown ?? 0),
    authors_et: Number(data.authors_et ?? 0),
    authors_non_et_incl_unknown: Number(data.authors_non_et_incl_unknown ?? 0),
  };

  return NextResponse.json(resp, {
    status: 200,
    headers: { 
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=7200" 
    },
  });
}