import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServer } from '@/lib/supabaseServer';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limitRaw = Number(searchParams.get('limit') || '6');
    const limit = Number.isFinite(limitRaw) ? Math.max(1, Math.min(50, Math.floor(limitRaw))) : 6;

    const supabase = createSupabaseServer();

    // Use materialized view: author_activity
    // Rank by pubs_last2y then cites_last2y (both desc). Ethiopia-affiliated only.
    const { data, error } = await supabase
      .from('author_activity')
      .select(
        'author_id, display_name, institution_id, institution_name, country_code, pubs_last2y, cites_last2y'
      )
      .eq('country_code', 'ET')
      .order('pubs_last2y', { ascending: false, nullsFirst: false })
      .order('cites_last2y', { ascending: false, nullsFirst: false })
      .limit(limit);

    if (error) {
      console.error('featured-authors supabase error:', error.message);
      return NextResponse.json([], { status: 200 });
    }

    const featuredAuthors = (data || []).map((row: any) => ({
      openalex_id: row.author_id,
      name: row.display_name,
      institution_name: row.institution_name ?? null,
      institution_id: row.institution_id ?? null,
      country_code: row.country_code ?? null,
    }));

    return NextResponse.json(featuredAuthors, { status: 200 });
  } catch (error) {
    console.error('GET /api/weekly/featured-authors error:', error);
    return NextResponse.json([], { status: 200 });
  }
}