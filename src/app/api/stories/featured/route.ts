// src/app/api/stories/featured/route.ts
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE!);

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const page  = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10));
  const per   = Math.max(1, Math.min(parseInt(searchParams.get("per") ?? "1", 10), 12));

  // Fetch all stories first, then deduplicate by work_id
  const { data, error } = await supabase
    .from("stories_curated_enriched_mv")
    .select(
      "work_id,title,headline,dek,summary,pub_date,discipline,author_name,institution_name,read_url"
    )
    .order("published_week", { ascending: false })
    .order("pub_date", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Deduplicate by work_id (keep first occurrence)
  const seen = new Set<string>();
  const uniqueStories = (data ?? []).filter((story) => {
    if (seen.has(story.work_id)) return false;
    seen.add(story.work_id);
    return true;
  });

  // Apply pagination to unique stories
  const from = (page - 1) * per;
  const to = from + per;
  const paginatedStories = uniqueStories.slice(from, to);

  return NextResponse.json({ 
    items: paginatedStories, 
    page, 
    per, 
    total: uniqueStories.length 
  });
}