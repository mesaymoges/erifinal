// src/app/api/retractions/route.ts
// Ensure Node runtime & dynamic responses
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.SUPABASE_URL!;
const SUPABASE_SERVICE_ROLE = process.env.SUPABASE_SERVICE_ROLE!;

function jsonError(message: string, status = 500) {
  return NextResponse.json({ error: message }, { status });
}

export async function GET(req: Request) {
  try {
    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE) {
      return jsonError("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE env vars", 500);
    }
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE);

    const { searchParams } = new URL(req.url);
    const kind = (searchParams.get("kind") ?? "works").toLowerCase(); // works|universities
    const order = (searchParams.get("order") ?? "recent").toLowerCase(); // recent|cited|title
    const limit = Math.min(
      parseInt(searchParams.get("limit") ?? "10", 10),
      kind === "universities" ? 1000 : 2000
    );

    if (kind === "universities") {
      const { data, error } = await supabase
        .from("retracted_et_university_counts")
        .select("*")
        .order("n_retracted_works", { ascending: false })
        .limit(limit);

      if (error) return jsonError(error.message, 500);
      return NextResponse.json(Array.isArray(data) ? data : []);
    }

    // kind === "works"
    let query = supabase.from("retracted_et_works_enriched").select("*");

    if (order === "cited") {
      query = query.order("cited_by_count", { ascending: false });
    } else if (order === "title") {
      query = query.order("title", { ascending: true });
    } else {
      query = query
        .order("retraction_date", { ascending: false, nullsFirst: false })
        .order("pub_date", { ascending: false });
    }

    const { data, error } = await query.limit(limit);
    if (error) return jsonError(error.message, 500);

    const rows = (Array.isArray(data) ? data : []).map((r: any) => {
      let reasons = r.retraction_reasons;
      if (typeof reasons === "string") {
        try { reasons = JSON.parse(reasons); } catch { reasons = []; }
      }
      if (!Array.isArray(reasons)) reasons = [];
      return {
        ...r,
        retraction_reasons: reasons,
        read_url: r?.doi ? `https://doi.org/${r.doi}` : r?.work_id ?? null,
      };
    });

    return NextResponse.json(rows);
  } catch (e: any) {
    return jsonError(e?.message || "Unexpected error", 500);
  }
}
