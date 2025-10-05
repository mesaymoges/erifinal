import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServer } from "@/lib/supabaseServer";

export const revalidate = 21600; // 6h

const schema = z.object({
  inst_a: z.string().url(),
  inst_b: z.string().url(),
  months: z.coerce.number().int().min(1).max(36).default(12),
});

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const parse = schema.safeParse({
      inst_a: searchParams.get("inst_a") ?? undefined,
      inst_b: searchParams.get("inst_b") ?? undefined,
      months: searchParams.get("months") ?? undefined,
    });
    if (!parse.success) {
      return NextResponse.json({ series: [] }, { status: 200 });
    }

    const { inst_a, inst_b, months } = parse.data;

    const supabase = createSupabaseServer();

    // Fetch latest N months in descending order, then reverse to ascending for chart
    const { data, error } = await supabase
      .from("university_pair_month")
      .select("month, frac_works, coauthored_works_raw")
      .eq("inst_a", inst_a)
      .eq("inst_b", inst_b)
      .order("month", { ascending: false })
      .range(0, months - 1);

    if (error) {
      console.error("/api/collab/pairs/month error", error);
      return NextResponse.json({ series: [] }, { status: 200 });
    }

    const series = (data ?? [])
      .slice()
      .reverse()
      .map((row) => ({
        month: new Date(row.month as any).toISOString().slice(0, 10),
        frac_works: Number(row.frac_works ?? 0),
        raw: Number(row.coauthored_works_raw ?? 0),
      }));

    return NextResponse.json({ series });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ series: [] }, { status: 200 });
  }
}