import { NextRequest, NextResponse } from 'next/server';

// In-memory cache with TTL
let cachedHomeData: any = null;
let cacheTimestamp: number = 0;
const CACHE_TTL = 3600000; // 1 hour in milliseconds

/**
 * Unified homepage data endpoint
 * Fetches all homepage sections in a single request with server-side caching
 */
export async function GET(request: NextRequest) {
  try {
    const now = Date.now();
    const forceRefresh = request.nextUrl.searchParams.get('refresh') === 'true';

    // Return cached data if still valid
    if (!forceRefresh && cachedHomeData && (now - cacheTimestamp) < CACHE_TTL) {
      return NextResponse.json({
        ...cachedHomeData,
        cached: true,
        cacheAge: Math.floor((now - cacheTimestamp) / 1000)
      });
    }

    // Parallel fetch all sections
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
    
    const [
      featuredNews,
      metrics,
      topAuthors,
      topInstitutions,
      topArticles,
      topJournals,
      topCollaborations,
      retractions
    ] = await Promise.all([
      fetch(`${baseUrl}/api/stories/featured`).then(r => r.ok ? r.json() : []).catch(() => []),
      fetch(`${baseUrl}/api/metrics`).then(r => r.ok ? r.json() : {}).catch(() => ({})),
      fetch(`${baseUrl}/api/authors/top?limit=10&window=all&sort=cites`).then(r => r.ok ? r.json() : []).catch(() => []),
      fetch(`${baseUrl}/api/universities/weekly?limit=10`).then(r => r.ok ? r.json() : []).catch(() => []),
      fetch(`${baseUrl}/api/works?limit=10&sort=cited_by_count`).then(r => r.ok ? r.json() : { works: [] }).then(d => d.works || []).catch(() => []),
      fetch(`${baseUrl}/api/journals/top?limit=10`).then(r => r.ok ? r.json() : []).catch(() => []),
      fetch(`${baseUrl}/api/collab/pairs?limit=10`).then(r => r.ok ? r.json() : []).catch(() => []),
      fetch(`${baseUrl}/api/retractions?limit=10`).then(r => r.ok ? r.json() : []).catch(() => [])
    ]);

    const homeData = {
      featuredNews,
      metrics,
      topAuthors,
      topInstitutions,
      topArticles,
      topJournals,
      topCollaborations,
      retractions,
      timestamp: now,
      cached: false
    };

    // Update cache
    cachedHomeData = homeData;
    cacheTimestamp = now;

    return NextResponse.json(homeData);
  } catch (error) {
    console.error('GET /api/home-data error:', error);
    
    // Return cached data even if stale on error
    if (cachedHomeData) {
      return NextResponse.json({
        ...cachedHomeData,
        cached: true,
        stale: true,
        cacheAge: Math.floor((Date.now() - cacheTimestamp) / 1000)
      });
    }

    return NextResponse.json({ error: 'Failed to fetch home data' }, { status: 500 });
  }
}

// Revalidate every hour
export const revalidate = 3600;