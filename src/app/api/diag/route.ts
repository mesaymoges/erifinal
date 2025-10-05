import { NextResponse } from 'next/server';
import { createSupabaseServer } from '@/lib/supabaseServer';

export const revalidate = 0; // no cache

export async function GET() {
  try {
    const url = process.env.SUPABASE_URL || '';
    const host = url ? new URL(url).host : null;

    const supabase = createSupabaseServer();

    // Counts (server-side, using service role)
    const wf = await supabase
      .from('weekly_feed')
      .select('*', { count: 'exact', head: true });
    const ar = await supabase
      .from('author_rankings')
      .select('*', { count: 'exact', head: true });
    const ur = await supabase
      .from('university_weekly_rank')
      .select('*', { count: 'exact', head: true });

    // Sample rows (prove shape) - try to get concepts if available
    const wfRows = await supabase
      .from('weekly_feed')
      .select('openalex_id, title, publication_date')
      .order('publication_date', { ascending: false })
      .limit(3);

    const arRows = await supabase
      .from('author_rankings')
      .select('display_name, fractional_works, weighted_citations, composite_score')
      .order('composite_score', { ascending: false })
      .limit(3);

    const urRows = await supabase
      .from('university_weekly_rank')
      .select('*')
      .order('weekly_rank', { ascending: true })
      .limit(3);

    return NextResponse.json({
      env: {
        has_SUPABASE_URL: !!process.env.SUPABASE_URL,
        has_SUPABASE_SERVICE_ROLE: !!process.env.SUPABASE_SERVICE_ROLE,
        supabase_host: host,
        image_provider: process.env.IMAGE_PROVIDER || null,
        cover_aspect: process.env.COVER_ASPECT || null,
      },
      counts: {
        weekly_feed: wf.count ?? null,
        author_rankings: ar.count ?? null,
        university_weekly_rank: ur.count ?? null,
      },
      samples: {
        weekly_feed: (wfRows as any).error ? (wfRows as any).error : (wfRows as any).data,
        author_rankings: (arRows as any).error ? (arRows as any).error : (arRows as any).data,
        university_weekly_rank: (urRows as any).error ? (urRows as any).error : (urRows as any).data,
      },
      errors: {
        weekly_feed: (wf as any).error,
        author_rankings: (ar as any).error,
        university_weekly_rank: (ur as any).error,
      },
    });
  } catch (e: any) {
    return NextResponse.json(
      { diag_error: e?.message || String(e) },
      { status: 500 }
    );
  }
}