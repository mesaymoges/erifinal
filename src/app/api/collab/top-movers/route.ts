import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServer } from "@/lib/supabaseServer";

export const revalidate = 21600; // 6h

const schema = z.object({
  category: z.enum(["ET-ET", "ET-INT"]).default("ET-ET"),
  lookback_months: z.coerce.number().int().min(2).max(6).default(2),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const parse = schema.safeParse({
      category: searchParams.get("category") ?? undefined,
      lookback_months: searchParams.get("lookback_months") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
    });
    if (!parse.success) {
      return NextResponse.json({ items: [] }, { status: 200 });
    }
    const { category, lookback_months, limit } = parse.data;

    const supabase = createSupabaseServer();

    // 1) Find the latest N distinct months available for this category
    const { data: monthsRows, error: monthsErr } = await supabase
      .from("university_pair_month")
      .select("month")
      .eq("pair_category", category)
      .order("month", { ascending: false })
      .limit(lookback_months);

    if (monthsErr) {
      console.error("/api/collab/top-movers months error", monthsErr);
      return NextResponse.json({ items: [] }, { status: 200 });
    }

    const months = Array.from(new Set((monthsRows ?? []).map((r: any) => r.month))).slice(0, lookback_months);
    if (months.length < 2) {
      return NextResponse.json({ items: [] }, { status: 200 });
    }

    const [currMonth, prevMonth] = [months[0], months[1]]; // latest, previous

    // 2) Pull both months' rows for this category
    const { data: rows, error } = await supabase
      .from("university_pair_month")
      .select("inst_a, inst_b, inst_a_name, inst_b_name, month, frac_works")
      .eq("pair_category", category)
      .in("month", [currMonth as any, prevMonth as any])
      .limit(20000); // generous cap

    if (error) {
      console.error("/api/collab/top-movers error", error);
      return NextResponse.json({ items: [] }, { status: 200 });
    }

    type Key = string;
    const byPair: Record<Key, { inst_a: string; inst_b: string; inst_a_name: string; inst_b_name: string; curr?: number; prev?: number }>
      = {};

    for (const r of rows ?? []) {
      const key = `${r.inst_a}__${r.inst_b}` as Key;
      if (!byPair[key]) {
        byPair[key] = {
          inst_a: r.inst_a,
          inst_b: r.inst_b,
          inst_a_name: r.inst_a_name,
          inst_b_name: r.inst_b_name,
        } as any;
      }
      const val = Number(r.frac_works ?? 0);
      if (String(r.month) === String(currMonth)) byPair[key].curr = val;
      if (String(r.month) === String(prevMonth)) byPair[key].prev = val;
    }

    const items = Object.values(byPair)
      .map((p) => {
        const curr = p.curr ?? 0;
        const prev = p.prev ?? 0;
        const delta = curr - prev;
        const pct = prev > 0 ? delta / prev : null;
        return { ...p, delta, pct, curr, prev };
      })
      .filter((x) => x.curr !== undefined && x.prev !== undefined)
      .sort((a, b) => {
        if (b.delta !== a.delta) return b.delta - a.delta;
        const ap = a.pct ?? -Infinity;
        const bp = b.pct ?? -Infinity;
        return bp - ap;
      })
      .slice(0, limit);

    return NextResponse.json({ items });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ items: [] }, { status: 200 });
  }
}