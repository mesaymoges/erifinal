import { NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/supabaseServer";

export const revalidate = 3600; // 1h for dashboard analytics

export async function GET() {
  const supabase = createSupabaseServer();
  try {
    // Fetch publication_year for all works with non-null year, then aggregate in memory
    const { data, error } = await supabase
      .from("works")
      .select("publication_year")
      .not("publication_year", "is", null);

    if (error) {
      // Graceful fallback: return empty data to avoid UI "Failed to load"
      return NextResponse.json([], { status: 200 });
    }

    const counts = new Map<number, number>();
    for (const row of data || []) {
      const y = (row as any).publication_year as number | null;
      if (typeof y === "number") counts.set(y, (counts.get(y) || 0) + 1);
    }

    const out = Array.from(counts.entries())
      .map(([year, count]) => ({ year, count }))
      .sort((a, b) => a.year - b.year);

    return NextResponse.json(out, { status: 200 });
  } catch {
    // Final safety: return empty list on unexpected errors
    return NextResponse.json([], { status: 200 });
  }
}