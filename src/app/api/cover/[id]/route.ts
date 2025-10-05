// Force Node runtime so Storage download works consistently
export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE!
);
const BUCKET = "covers";

/**
 * Generate filename candidates for a work ID like:
 *   https://openalex.org/W4412111158
 *
 * We try four patterns:
 *  1) underscores for all non [a-zA-Z0-9_-]  -> https_openalex_org_W4412111158
 *  2) remove ALL non [a-zA-Z0-9]             -> httpsopenalexorgW4412111158
 *  3) KEEP letters/digits and DOTS only      -> httpsopenalex.orgW4412111158  <-- YOUR FILES
 *  4) original ID as-is (very unlikely, but harmless)
 *
 * And both .png and .jpg extensions.
 */
function candidates(id: string) {
  const a = id.replace(/[^a-zA-Z0-9_-]/g, "_");
  const b = id.replace(/[^a-zA-Z0-9]/g, "");
  const c = id.replace(/[^a-zA-Z0-9.]/g, ""); // <-- keeps dots (matches your keys)
  const originals = [id, decodeURIComponent(id)];

  const bases = [a, b, c, ...originals];
  const exts = [".png", ".jpg"];

  const out: string[] = [];
  for (const base of bases) {
    for (const ext of exts) out.push(`${base}${ext}`);
  }
  // De-duplicate while preserving order
  return Array.from(new Set(out));
}

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const workId = params.id;

  for (const name of candidates(workId)) {
    const dl = await supabase.storage.from(BUCKET).download(name);
    if (!dl.error && dl.data) {
      const buf = Buffer.from(await dl.data.arrayBuffer());
      const mime = name.toLowerCase().endsWith(".png") ? "image/png" : "image/jpeg";
      return new Response(buf, {
        status: 200,
        headers: {
          "Content-Type": mime,
          "Cache-Control": "public, max-age=31536000, immutable",
        },
      });
    }
  }

  // If none matched, fall back (ensure this exists in /public)
  return NextResponse.redirect("/cover-fallback.jpg", 302);
}
