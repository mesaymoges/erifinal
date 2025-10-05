import { NextRequest, NextResponse } from 'next/server';

// Sample journal data where Ethiopian researchers publish
const sampleJournalCounts = [
  {
    journal_id: 'https://openalex.org/S2764455446',
    journal_name: 'African Journal of Agricultural Research',
    publication_count: 142
  },
  {
    journal_id: 'https://openalex.org/S2764455448',
    journal_name: 'Ethiopian Journal of Health Sciences',
    publication_count: 98
  },
  {
    journal_id: 'https://openalex.org/S2764455447',
    journal_name: 'East African Medical Journal',
    publication_count: 87
  },
  {
    journal_id: 'https://openalex.org/S2764455455',
    journal_name: 'African Journal of Environmental Science and Technology',
    publication_count: 73
  },
  {
    journal_id: 'https://openalex.org/S2764455449',
    journal_name: 'Journal of African Earth Sciences',
    publication_count: 65
  },
  {
    journal_id: 'https://openalex.org/S2764455451',
    journal_name: 'Tropical Medicine & International Health',
    publication_count: 58
  },
  {
    journal_id: 'https://openalex.org/S2764455450',
    journal_name: 'African Journal of Biotechnology',
    publication_count: 54
  },
  {
    journal_id: 'https://openalex.org/S2764455452',
    journal_name: 'African Journal of Food Science',
    publication_count: 47
  },
  {
    journal_id: 'https://openalex.org/S2764455454',
    journal_name: 'Ethiopian Journal of Education and Sciences',
    publication_count: 43
  },
  {
    journal_id: 'https://openalex.org/S2764455456',
    journal_name: 'Journal of Veterinary Medicine and Animal Health',
    publication_count: 39
  },
  {
    journal_id: 'https://openalex.org/S137773608',
    journal_name: 'Nature',
    publication_count: 31
  },
  {
    journal_id: 'https://openalex.org/S2764455444',
    journal_name: 'PLOS ONE',
    publication_count: 28
  },
  {
    journal_id: 'https://openalex.org/S205749712',
    journal_name: 'Science',
    publication_count: 24
  },
  {
    journal_id: 'https://openalex.org/S4210168686',
    journal_name: 'Journal of Agricultural Science',
    publication_count: 22
  },
  {
    journal_id: 'https://openalex.org/S2764455457',
    journal_name: 'Ethiopian Journal of Business and Economics',
    publication_count: 19
  }
];

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 100);

    // Return sample data already sorted by publication_count (descending)
    const results = sampleJournalCounts.slice(0, limit);

    return NextResponse.json(results);

  } catch (error) {
    console.error('GET /api/rankings/journals/ethiopia/all-time error:', error);
    return NextResponse.json({ 
      error: 'Internal server error',
      code: 'INTERNAL_ERROR'
    }, { status: 500 });
  }
}