import { NextRequest, NextResponse } from 'next/server';

// Sample weekly journal data
const sampleWeeklyJournalCounts = [
  {
    journal_id: 'https://openalex.org/S2764455446',
    journal_name: 'African Journal of Agricultural Research',
    publication_count: 8
  },
  {
    journal_id: 'https://openalex.org/S2764455448',
    journal_name: 'Ethiopian Journal of Health Sciences',
    publication_count: 6
  },
  {
    journal_id: 'https://openalex.org/S2764455447',
    journal_name: 'East African Medical Journal',
    publication_count: 5
  },
  {
    journal_id: 'https://openalex.org/S2764455444',
    journal_name: 'PLOS ONE',
    publication_count: 4
  },
  {
    journal_id: 'https://openalex.org/S2764455455',
    journal_name: 'African Journal of Environmental Science and Technology',
    publication_count: 3
  },
  {
    journal_id: 'https://openalex.org/S2764455451',
    journal_name: 'Tropical Medicine & International Health',
    publication_count: 3
  },
  {
    journal_id: 'https://openalex.org/S137773608',
    journal_name: 'Nature',
    publication_count: 2
  },
  {
    journal_id: 'https://openalex.org/S4210168686',
    journal_name: 'Journal of Agricultural Science',
    publication_count: 2
  }
];

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 100);

    // Get current ISO week dates for metadata
    const now = new Date();
    const currentWeekStart = getISOWeekStart(now);
    const currentWeekEnd = getISOWeekEnd(currentWeekStart);
    
    const weekStartStr = currentWeekStart.toISOString().split('T')[0];
    const weekEndStr = currentWeekEnd.toISOString().split('T')[0];

    // Return sample data with week metadata
    const results = sampleWeeklyJournalCounts
      .slice(0, limit)
      .map(item => ({
        ...item,
        week_start: weekStartStr,
        week_end: weekEndStr,
        most_recent: true
      }));

    return NextResponse.json(results);

  } catch (error) {
    console.error('GET error:', error);
    return NextResponse.json({ 
      error: 'Internal server error: ' + error 
    }, { status: 500 });
  }
}

function getISOWeekStart(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Adjust when day is Sunday
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

function getISOWeekEnd(weekStart: Date): Date {
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 6);
  weekEnd.setHours(23, 59, 59, 999);
  return weekEnd;
}