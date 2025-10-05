// src/app/api/countries/route.ts
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE!
);

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const kind = (searchParams.get("kind") ?? "foreign").toLowerCase(); // foreign | modes | combined
    const window = (searchParams.get("window") ?? "all").toLowerCase(); // all | 30d | 7d

    // Tables per window
    const foreignTable =
      window === "30d"
        ? "collab_foreign_unis_30d"
        : window === "7d"
        ? "collab_foreign_unis_7d"
        : "collab_foreign_unis_alltime";

    const modesTable =
      window === "30d"
        ? "collab_modes_30d"
        : window === "7d"
        ? "collab_modes_7d"
        : "collab_modes_alltime";

    // Helpers
    const readForeign = async (limit: number) => {
      const { data, error } = await supabase
        .from(foreignTable)
        .select("*")
        .order("works_count", { ascending: false })
        .limit(limit);
      if (error) throw error;
      return data ?? [];
    };

    const readModes = async (limit: number, sort: "intl" | "local") => {
      const orderCol = sort === "local" ? "local_local_works" : "local_international_works";
      const { data, error } = await supabase
        .from(modesTable)
        .select("*")
        .order(orderCol, { ascending: false })
        .limit(limit);
      if (error) throw error;
      return data ?? [];
    };

    if (kind === "foreign") {
      const limit = Math.min(parseInt(searchParams.get("limit") ?? "10", 10), 100);
      const rows = await readForeign(limit);
      return NextResponse.json(rows);
    }

    if (kind === "modes") {
      const limit = Math.min(parseInt(searchParams.get("limit") ?? "10", 10), 500);
      const sortParam = (searchParams.get("sort") ?? "intl").toLowerCase();
      const sort = sortParam === "local" ? "local" : "intl";
      const rows = await readModes(limit, sort as "intl" | "local");
      return NextResponse.json(rows);
    }

    // kind === combined
    const limitForeign = Math.min(parseInt(searchParams.get("limit_foreign") ?? "10", 10), 100);
    const limitModes = Math.min(parseInt(searchParams.get("limit_modes") ?? "10", 10), 100);
    const sortParam = (searchParams.get("sort") ?? "intl").toLowerCase();
    const sort = sortParam === "local" ? "local" : "intl";

    const [foreignRows, modeRows] = await Promise.all([
      readForeign(limitForeign),
      readModes(limitModes, sort as "intl" | "local"),
    ]);

    return NextResponse.json({
      foreign: foreignRows,
      modes: modeRows,
      window,
      sort,
    });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Failed to load" }, { status: 500 });
  }
}
