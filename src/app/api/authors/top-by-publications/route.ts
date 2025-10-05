import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServer } from '@/lib/supabaseServer';

export const revalidate = 1800; // 30 minutes

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const limitParam = searchParams.get('limit');

    // Validate limit parameter
    let limit = 5; // default
    if (limitParam) {
      const parsedLimit = parseInt(limitParam);
      if (isNaN(parsedLimit) || parsedLimit < 1) {
        return NextResponse.json([], { status: 200 });
      }
      limit = Math.min(parsedLimit, 50); // max 50
    }

    const supabase = createSupabaseServer();

    // Prefer RPC if available
    try {
      const { data: rpcData, error: rpcError } = await supabase
        .rpc('top_experts_by_publications', { limit_param: limit });
      if (!rpcError && Array.isArray(rpcData) && rpcData.length > 0) {
        return NextResponse.json(rpcData, { status: 200 });
      }
    } catch {}

    // Fallback: compute over the last 24 months using lightweight in-memory aggregation
    const since = new Date();
    since.setMonth(since.getMonth() - 24);
    const sinceISO = since.toISOString().slice(0, 10); // YYYY-MM-DD

    // 1) Pull recent works within 24 months with concepts (cap to avoid huge transfers)
    const WORKS_CAP = 2000; // lower cap to keep batching reasonable
    const { data: works, error: worksError } = await supabase
      .from('works')
      .select('openalex_id, concepts')
      .gte('publication_date', sinceISO)
      .not('concepts', 'is', null)
      .order('publication_date', { ascending: false })
      .limit(WORKS_CAP);

    if (worksError || !works || works.length === 0) {
      // Global fallback: top authors by publications across all fields (24m)
      const { data: globalCounts, error: globalErr } = await supabase
        .from('authorships')
        .select('author_id, work_id, works!inner(publication_date)')
        .gte('works.publication_date', sinceISO);

      if (globalErr || !globalCounts || globalCounts.length === 0) {
        return NextResponse.json([], { status: 200 });
      }

      const counts = new Map<string, Set<string>>();
      for (const row of globalCounts as any[]) {
        const aid = row.author_id as string | null;
        const wid = row.work_id as string | null;
        if (!aid || !wid) continue;
        if (!counts.has(aid)) counts.set(aid, new Set());
        counts.get(aid)!.add(wid);
      }

      // sort by publications desc
      const sorted = Array.from(counts.entries())
        .map(([aid, set]) => ({ author_id: aid, publications: set.size }))
        .sort((a, b) => b.publications - a.publications)
        .slice(0, limit);

      // fetch names
      const authorIds = sorted.map((r) => r.author_id);
      let names = new Map<string, string | null>();
      if (authorIds.length > 0) {
        const { data: authors, error: authorsErr } = await supabase
          .from('authors')
          .select('id, display_name')
          .in('id', authorIds);
        if (!authorsErr && authors) {
          names = new Map(authors.map((a: any) => [a.id as string, (a.display_name as string) ?? null]));
        }
      }

      const result = sorted.map((r) => ({
        field: 'All fields',
        author_id: r.author_id,
        display_name: names.get(r.author_id) ?? null,
        publications: r.publications,
      }));

      return NextResponse.json(result, { status: 200 });
    }

    const workIds = works.map((w: any) => w.openalex_id as string).filter(Boolean);

    // 2) Pull authorships for these works only, in batches to avoid IN() limits
    const BATCH_SIZE = 500;
    const authorshipsAll: Array<{ author_id: string; work_id: string }> = [];

    for (let i = 0; i < workIds.length; i += BATCH_SIZE) {
      const slice = workIds.slice(i, i + BATCH_SIZE);
      const { data: authorships, error: authError } = await supabase
        .from('authorships')
        .select('author_id, work_id')
        .in('work_id', slice)
        .not('author_id', 'is', null);

      if (authError) {
        continue; // skip this batch
      }
      if (authorships && authorships.length > 0) {
        for (const a of authorships) {
          const wid = (a as any).work_id as string;
          const aid = (a as any).author_id as string;
          if (wid && aid) authorshipsAll.push({ author_id: aid, work_id: wid });
        }
      }
    }

    if (authorshipsAll.length === 0) {
      // Global fallback when no authorships were fetched for selected works
      const { data: globalCounts, error: globalErr } = await supabase
        .from('authorships')
        .select('author_id, work_id, works!inner(publication_date)')
        .gte('works.publication_date', sinceISO);

      if (globalErr || !globalCounts || globalCounts.length === 0) {
        return NextResponse.json([], { status: 200 });
      }

      const counts = new Map<string, Set<string>>();
      for (const row of globalCounts as any[]) {
        const aid = row.author_id as string | null;
        const wid = row.work_id as string | null;
        if (!aid || !wid) continue;
        if (!counts.has(aid)) counts.set(aid, new Set());
        counts.get(aid)!.add(wid);
      }

      const sorted = Array.from(counts.entries())
        .map(([aid, set]) => ({ author_id: aid, publications: set.size }))
        .sort((a, b) => b.publications - a.publications)
        .slice(0, limit);

      const authorIds = sorted.map((r) => r.author_id);
      let names = new Map<string, string | null>();
      if (authorIds.length > 0) {
        const { data: authors, error: authorsErr } = await supabase
          .from('authors')
          .select('id, display_name')
          .in('id', authorIds);
        if (!authorsErr && authors) {
          names = new Map(authors.map((a: any) => [a.id as string, (a.display_name as string) ?? null]));
        }
      }

      const result = sorted.map((r) => ({
        field: 'All fields',
        author_id: r.author_id,
        display_name: names.get(r.author_id) ?? null,
        publications: r.publications,
      }));

      return NextResponse.json(result, { status: 200 });
    }

    // 3) Aggregate counts: top-level concepts (level <= 1) -> author -> unique works
    const fieldAuthorWorks = new Map<string, Map<string, Set<string>>>();

    const worksById = new Map<string, any>();
    for (const w of works) worksById.set((w as any).openalex_id as string, w);

    for (const a of authorshipsAll) {
      const work = worksById.get(a.work_id);
      if (!work) continue;

      const concepts = (work as any).concepts as any[] | null;
      if (!Array.isArray(concepts)) continue;

      for (const c of concepts) {
        if (!c || typeof c !== 'object') continue;
        const levelRaw = (c as any).level;
        const level = typeof levelRaw === 'number' ? levelRaw : parseInt(String(levelRaw ?? '99'), 10);
        const field = (c as any).display_name as string | undefined;
        if (!field || isNaN(level) || level > 1) continue;

        if (!fieldAuthorWorks.has(field)) fieldAuthorWorks.set(field, new Map());
        const authorMap = fieldAuthorWorks.get(field)!;
        if (!authorMap.has(a.author_id)) authorMap.set(a.author_id, new Set());
        authorMap.get(a.author_id)!.add(a.work_id);
      }
    }

    // 4) Compute top author per field, then take global top N
    const rows: { field: string; author_id: string; publications: number }[] = [];
    for (const [field, authorMap] of fieldAuthorWorks) {
      let bestAuthor = '';
      let bestCount = 0;
      for (const [authorId, workSet] of authorMap) {
        const count = workSet.size;
        if (count > bestCount || (count === bestCount && authorId < bestAuthor)) {
          bestAuthor = authorId;
          bestCount = count;
        }
      }
      if (bestAuthor && bestCount > 0) {
        rows.push({ field, author_id: bestAuthor, publications: bestCount });
      }
    }

    if (rows.length === 0) {
      // Final fallback: use global counts to avoid empty UI
      const { data: globalCounts, error: globalErr } = await supabase
        .from('authorships')
        .select('author_id, work_id, works!inner(publication_date)')
        .gte('works.publication_date', sinceISO);

      if (globalErr || !globalCounts || globalCounts.length === 0) {
        return NextResponse.json([], { status: 200 });
      }

      const counts = new Map<string, Set<string>>();
      for (const row of globalCounts as any[]) {
        const aid = row.author_id as string | null;
        const wid = row.work_id as string | null;
        if (!aid || !wid) continue;
        if (!counts.has(aid)) counts.set(aid, new Set());
        counts.get(aid)!.add(wid);
      }

      const sorted = Array.from(counts.entries())
        .map(([aid, set]) => ({ author_id: aid, publications: set.size }))
        .sort((a, b) => b.publications - a.publications)
        .slice(0, limit);

      const authorIds = sorted.map((r) => r.author_id);
      let names = new Map<string, string | null>();
      if (authorIds.length > 0) {
        const { data: authors, error: authorsErr } = await supabase
          .from('authors')
          .select('id, display_name')
          .in('id', authorIds);
        if (!authorsErr && authors) {
          names = new Map(authors.map((a: any) => [a.id as string, (a.display_name as string) ?? null]));
        }
      }

      const result = sorted.map((r) => ({
        field: 'All fields',
        author_id: r.author_id,
        display_name: names.get(r.author_id) ?? null,
        publications: r.publications,
      }));

      return NextResponse.json(result, { status: 200 });
    }

    rows.sort((a, b) => b.publications - a.publications);
    const top = rows.slice(0, limit);

    // 5) Fetch display names for the selected authors (batched)
    const authorIds = Array.from(new Set(top.map((r) => r.author_id)));
    const names = new Map<string, string | null>();
    const NAME_BATCH = 500;
    for (let i = 0; i < authorIds.length; i += NAME_BATCH) {
      const slice = authorIds.slice(i, i + NAME_BATCH);
      const { data: authors, error: authorsErr } = await supabase
        .from('authors')
        .select('id, display_name')
        .in('id', slice);
      if (!authorsErr && authors) {
        for (const a of authors) {
          names.set((a as any).id as string, ((a as any).display_name as string) ?? null);
        }
      }
    }

    const result = top.map((r) => ({
      field: r.field,
      author_id: r.author_id,
      display_name: names.get(r.author_id) ?? null,
      publications: r.publications,
    }));

    return NextResponse.json(result, { status: 200 });
  } catch {
    return NextResponse.json([], { status: 200 });
  }
}