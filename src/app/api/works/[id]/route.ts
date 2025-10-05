import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/supabaseServer";

export const revalidate = 86400; // 24h for individual work pages

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const supabase = createSupabaseServer();
  const id = decodeURIComponent(params.id);

  // Try primary source: works table
  const { data: work, error: worksError } = await supabase
    .from("works")
    .select(
      "openalex_id, title, abstract_text, publication_year, publication_date, host_venue, is_oa, cited_by_count, concepts, doi"
    )
    .eq("openalex_id", id)
    .limit(1)
    .maybeSingle();

  if (worksError) return NextResponse.json({ error: worksError.message }, { status: 500 });
  if (work) return NextResponse.json(work);

  // Fallback: weekly_feed (handles cases where works table isn't populated yet)
  const { data: fallback, error: feedError } = await supabase
    .from("weekly_feed")
    .select(
      "openalex_id, title, abstract_text, publication_year, publication_date, host_venue, is_oa, cited_by_count, concepts, doi"
    )
    .eq("openalex_id", id)
    .limit(1)
    .maybeSingle();

  if (feedError) return NextResponse.json({ error: feedError.message }, { status: 500 });
  if (!fallback) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json(fallback);
}