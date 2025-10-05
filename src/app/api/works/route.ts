export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE!
);

function json(data: any, status = 200) {
  return NextResponse.json(data, { status });
}
function jsonError(message: string, status = 500, extra?: any) {
  return json({ error: message, ...extra }, status);
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const q = (searchParams.get("q") ?? searchParams.get("query") ?? "").trim();
    const page = Math.max(parseInt(searchParams.get("page") || "1", 10), 1);
    const pageSize = Math.min(Math.max(parseInt(searchParams.get("page_size") || "20", 10), 1), 50);

    if (q.length < 2) {
      return json({ query: q, page, page_size: pageSize, rows: [], note: "min length 2" });
    }

    const offset = (page - 1) * pageSize;

    // --- Full-text search with LEFT JOIN to get ET institution
    const { data: ftsData, error: ftsError, count } = await supabase
      .from("et_search_docs")
      .select(
        `
        work_id,
        title,
        pub_date,
        cited_by_count,
        host_venue,
        institutions:et_authorships!inner (
          institutions:institutions!inner (
            name
          )
        )
        `,
        { count: "exact" }
      )
      .textSearch("doc", q, { type: "websearch" })
      .order("cited_by_count", { ascending: false })
      .order("pub_date", { ascending: false, nullsFirst: false })
      .range(offset, offset + pageSize - 1);

    if (!ftsError && Array.isArray(ftsData)) {
      const rows = ftsData.map((r: any) => ({
        work_id: r.work_id,
        title: r.title ?? "Untitled",
        pub_date: r.pub_date ?? null,
        cited_by_count: r.cited_by_count ?? null,
        journal_name: r.host_venue ?? null,
        institution_name: r.institutions?.[0]?.institutions?.name ?? null,
      }));
      return json({ query: q, page, page_size: pageSize, total: count, rows, engine: "fts(doc)" });
    }

    // --- Fallback: title ILIKE
    const like = `%${q}%`;
    const { data: fbData, error: fbError, count: fbCount } = await supabase
      .from("et_search_docs")
      .select("work_id,title,pub_date,cited_by_count,host_venue", { count: "exact" })
      .ilike("title", like)
      .order("cited_by_count", { ascending: false })
      .order("pub_date", { ascending: false, nullsFirst: false })
      .range(offset, offset + pageSize - 1);

    if (fbError) {
      return jsonError("Search failed", 500, { detail: fbError.message });
    }

    const rows = (fbData ?? []).map((r: any) => ({
      work_id: r.work_id,
      title: r.title ?? "Untitled",
      pub_date: r.pub_date ?? null,
      cited_by_count: r.cited_by_count ?? null,
      journal_name: r.host_venue ?? null,
      institution_name: null, // can't get in fallback cheaply
    }));

    return json({ query: q, page, page_size: pageSize, total: fbCount, rows, engine: "ilike(title)" });
  } catch (e: any) {
    return jsonError(e?.message || "Unexpected error");
  }
}
