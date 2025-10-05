import { NextRequest, NextResponse } from 'next/server';

// Sample Ethiopian experts data
const sampleEthiopianExperts = [
  {
    author_id: 1,
    openalex_id: 'https://openalex.org/A2847593621',
    author_name: 'Dr. Aklilu Lemma Bekele',
    total_publications: 45,
    total_citations: 892,
    institution_id: 'https://openalex.org/I86987651',
    institution_name: 'Addis Ababa University',
    institution_country_code: 'ET',
    primary_field: 'Medicine'
  },
  {
    author_id: 6,
    openalex_id: 'https://openalex.org/A7384920573',
    author_name: 'Prof. Meseret Girma Kebede',
    total_publications: 23,
    total_citations: 743,
    institution_id: 'https://openalex.org/I67523894',
    institution_name: 'University of Gondar',
    institution_country_code: 'ET',
    primary_field: 'Public Health'
  },
  {
    author_id: 7,
    openalex_id: 'https://openalex.org/A8473920584',
    author_name: 'Dr. Temesgen Alemu Desta',
    total_publications: 31,
    total_citations: 687,
    institution_id: 'https://openalex.org/I52847362',
    institution_name: 'Haramaya University',
    institution_country_code: 'ET',
    primary_field: 'Veterinary Science'
  },
  {
    author_id: 2,
    openalex_id: 'https://openalex.org/A3956284739',
    author_name: 'Prof. Selamawit Teshome Hailu',
    total_publications: 38,
    total_citations: 634,
    institution_id: 'https://openalex.org/I42376482',
    institution_name: 'Bahir Dar University',
    institution_country_code: 'ET',
    primary_field: 'Agriculture'
  },
  {
    author_id: 3,
    openalex_id: 'https://openalex.org/A4729583641',
    author_name: 'Dr. Dawit Mekonnen Girma',
    total_publications: 32,
    total_citations: 578,
    institution_id: 'https://openalex.org/I73954627',
    institution_name: 'Jimma University',
    institution_country_code: 'ET',
    primary_field: 'Engineering'
  }
];

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 100);

    // Return sample data sorted by citations (descending)
    const results = sampleEthiopianExperts
      .sort((a, b) => {
        // Primary sort: total_citations descending
        if (b.total_citations !== a.total_citations) {
          return b.total_citations - a.total_citations;
        }
        // Tie-breaker: total_publications descending
        return b.total_publications - a.total_publications;
      })
      .slice(0, limit);

    return NextResponse.json(results);

  } catch (error) {
    console.error('GET /api/rankings/experts/citations error:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error: ' + error,
        code: 'INTERNAL_ERROR'
      }, 
      { status: 500 }
    );
  }
}