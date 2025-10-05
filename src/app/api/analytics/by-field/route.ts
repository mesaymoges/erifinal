import { NextRequest, NextResponse } from "next/server";

export const revalidate = 3600; // 1h for dashboard analytics

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const limit = Math.min(200, Math.max(1, Number(searchParams.get("limit") || 30)));

  const url = process.env.SUPABASE_URL!;
  const key = process.env.SUPABASE_SERVICE_ROLE!;

  // Prefer calling an RPC if present (created via migration): by_field(limit int)
  const rpcUrl = `${url}/rest/v1/rpc/by_field`;
  try {
    const r = await fetch(`${rpcUrl}?limit=${limit}`, {
      method: "POST",
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        Accept: "application/json",
        "Content-Type": "application/json",
        Prefer: "return=representation",
      },
      body: JSON.stringify({ limit }),
      cache: "no-store",
    });

    if (r.ok) {
      const rows: Array<{ field: string; count: number }> = await r.json();
      return NextResponse.json(rows, { status: 200 });
    }

    // Graceful fallback when RPC not available
    return NextResponse.json([], { status: 200 });
  } catch {
    // Final safety: avoid surfacing 500s to the UI
    return NextResponse.json([], { status: 200 });
  }
}