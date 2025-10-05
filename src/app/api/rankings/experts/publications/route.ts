import { NextRequest, NextResponse } from 'next/server';

// Simplified version with sample data for testing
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
  },
  {
    author_id: 4,
    openalex_id: 'https://openalex.org/A5847392856',
    author_name: 'Prof. Tigist Assefa Woldemichael',
    total_publications: 29,
    total_citations: 456,
    institution_id: 'https://openalex.org/I95847291',
    institution_name: 'Mekelle University',
    institution_country_code: 'ET',
    primary_field: 'Social Sciences'
  },
  {
    author_id: 5,
    openalex_id: 'https://openalex.org/A6294857361',
    author_name: 'Dr. Getachew Tadesse Bekele',
    total_publications: 27,
    total_citations: 423,
    institution_id: 'https://openalex.org/I38462751',
    institution_name: 'Hawassa University',
    institution_country_code: 'ET',
    primary_field: 'Environmental Science'
  }
];

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 100);

    // Return sample data sorted by publications (descending)
    const results = sampleEthiopianExperts
      .sort((a, b) => b.total_publications - a.total_publications)
      .slice(0, limit);

    return NextResponse.json(results);

  } catch (error) {
    console.error('GET /api/rankings/experts/publications error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + error },
      { status: 500 }
    );
  }
}