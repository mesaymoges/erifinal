import { NextRequest, NextResponse } from 'next/server';

// Cached response for build-time
let cachedResponse: any = null;

export async function GET(request: NextRequest) {
  try {
    // Return cached if available
    if (cachedResponse) {
      return NextResponse.json(cachedResponse);
    }

    // During build phase or if no DB configured, return empty array
    if (!process.env.DATABASE_URL || process.env.DATABASE_URL === 'undefined') {
      console.log("Database not available, returning empty trends data");
      return NextResponse.json([]);
    }

    // Lazy import db only when needed
    const { db } = await import('@/db');
    const { sql } = await import('drizzle-orm');

    const results = await db.execute(sql`
      SELECT 
        publication_year as year,
        COUNT(*) as count,
        SUM(cited_by_count) as total_citations
      FROM works
      WHERE publication_year IS NOT NULL
        AND publication_year >= 2000
        AND publication_year <= EXTRACT(YEAR FROM CURRENT_DATE)
      GROUP BY publication_year
      ORDER BY publication_year ASC
    `);

    const trends = results.rows.map((row: any) => ({
      year: Number(row.year),
      publications: Number(row.count),
      citations: Number(row.total_citations || 0)
    }));

    // Cache the response
    cachedResponse = trends;

    return NextResponse.json(trends);
  } catch (error) {
    console.error('GET /api/trends/yearly error:', error);
    return NextResponse.json([]);
  }
}