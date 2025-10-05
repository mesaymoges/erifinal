import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/supabaseServer";

export const revalidate = 3600; // 1h for dashboard analytics

function parseParams(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const limit = Math.min(200, Math.max(1, Number(searchParams.get("limit") || 50)));
  const window = (searchParams.get("window") || "all").toLowerCase() as "all" | "7d" | "24m";
  const mode = (searchParams.get("mode") || "raw").toLowerCase() as "raw" | "fractional";
  return { limit, window, mode };
}

export async function GET(req: NextRequest) {
  const { limit, window, mode } = parseParams(req);
  const supabase = createSupabaseServer();

  try {
    // Fractional 7d: use the existing view university_weekly_rank
    if (mode === "fractional" && window === "7d") {
      const { data, error } = await supabase
        .from("university_weekly_rank")
        .select("institution_id, display_name, fractional_works_7d")
        .order("fractional_works_7d", { ascending: false })
        .limit(limit);

      if (error) {
        // Graceful fallback
        return NextResponse.json([], { status: 200 });
      }

      const rows = (data || []).map((r: any) => ({ id: r.institution_id, name: r.display_name, count: Number(r.fractional_works_7d) || 0 }));
      return NextResponse.json(rows, { status: 200 });
    }

    // RAW overall: count distinct works per institution_id
    // 1) group counts
    const grouped = await supabase
      .from("authorships")
      .select("institution_id, work_id")
      .not("institution_id", "is", null);

    if (grouped.error) {
      return NextResponse.json([], { status: 200 });
    }

    // Aggregate in-memory (distinct work per institution)
    const counts = new Map<string, Set<string>>();
    for (const row of grouped.data || []) {
      const id = row.institution_id as string | null;
      const wid = row.work_id as string | null;
      if (!id || !wid) continue;
      if (!counts.has(id)) counts.set(id, new Set());
      counts.get(id)!.add(wid);
    }

    const pairs = Array.from(counts.entries()).map(([id, set]) => ({ id, count: set.size }));
    pairs.sort((a, b) => b.count - a.count);
    const top = pairs.slice(0, limit);

    // 2) fetch names from institutions
    const ids = top.map((t) => t.id);
    if (ids.length === 0) {
      return NextResponse.json([], { status: 200 });
    }
    const namesRes = await supabase
      .from("institutions")
      .select("id, display_name")
      .in("id", ids);
    if (namesRes.error) {
      return NextResponse.json([], { status: 200 });
    }

    const nameMap = new Map((namesRes.data || []).map((i: any) => [i.id, i.display_name]));
    const rows = top.map((t) => ({ id: t.id, name: nameMap.get(t.id) || t.id, count: t.count }));
    return NextResponse.json(rows, { status: 200 });
  } catch {
    // Graceful final fallback
    return NextResponse.json([], { status: 200 });
  }
}