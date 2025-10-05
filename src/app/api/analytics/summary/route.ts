import { NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/supabaseServer";
export const revalidate = 3600; // 1h for dashboard analytics

export async function GET() {
  const supabase = createSupabaseServer();

  try {
    // Counts
    const [worksCountRes, instCountRes, authCountRes, latestDateRes] = await Promise.all([
      supabase.from("works").select("openalex_id", { count: "exact", head: true }),
      supabase.from("institutions").select("id", { count: "exact", head: true }),
      supabase.from("authorships").select("work_id", { count: "exact", head: true }),
      supabase
        .from("works")
        .select("publication_date")
        .order("publication_date", { ascending: false })
        .limit(1),
    ]);

    if (worksCountRes.error || instCountRes.error || authCountRes.error || latestDateRes.error) {
      // Graceful fallback with zeros to avoid UI error state
      return NextResponse.json({
        works_count: 0,
        institutions_count: 0,
        authorships_count: 0,
        latest_pubdate: null,
      }, { status: 200 });
    }

    const latest_pubdate = latestDateRes.data?.[0]?.publication_date ?? null;

    return NextResponse.json({
      works_count: worksCountRes.count ?? 0,
      institutions_count: instCountRes.count ?? 0,
      authorships_count: authCountRes.count ?? 0,
      latest_pubdate,
    });
  } catch {
    // Final safety on unexpected errors
    return NextResponse.json({
      works_count: 0,
      institutions_count: 0,
      authorships_count: 0,
      latest_pubdate: null,
    }, { status: 200 });
  }
}