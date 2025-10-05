import { NextRequest, NextResponse } from 'next/server';

// Sample data that matches the expected format
const sampleTopExperts = [
  {
    author_openalex_id: 'https://openalex.org/A9012345678',
    author_name: 'Prof. Kebede Worku Desta',
    publications_count: 45,
    institution_name: 'Addis Ababa University',
    institution_id: 'https://openalex.org/I38484848',
  },
  {
    author_openalex_id: 'https://openalex.org/A0123456789',
    author_name: 'Dr. Almaz Tefera Gonfa',
    publications_count: 38,
    institution_name: 'Bahir Dar University',
    institution_id: 'https://openalex.org/I39595959',
  },
  {
    author_openalex_id: 'https://openalex.org/A1234098765',
    author_name: 'Prof. Mulugeta Asres Teferi',
    publications_count: 32,
    institution_name: 'Jimma University',
    institution_id: 'https://openalex.org/I40606060',
  },
  {
    author_openalex_id: 'https://openalex.org/A2345109876',
    author_name: 'Dr. Yeshitila Asteraye Teka',
    publications_count: 29,
    institution_name: 'Mekelle University',
    institution_id: 'https://openalex.org/I41717171',
  },
  {
    author_openalex_id: 'https://openalex.org/A3456210987',
    author_name: 'Prof. Teshome Deressa Hirpa',
    publications_count: 26,
    institution_name: 'Hawassa University',
    institution_id: 'https://openalex.org/I42828282',
  },
  {
    author_openalex_id: 'https://openalex.org/A4567321098',
    author_name: 'Dr. Birtukan Atinkut Zegeye',
    publications_count: 24,
    institution_name: 'Gondar University',
    institution_id: 'https://openalex.org/I43939393',
  },
  {
    author_openalex_id: 'https://openalex.org/A5678432109',
    author_name: 'Prof. Getachew Bekele Dadi',
    publications_count: 22,
    institution_name: 'Haramaya University',
    institution_id: 'https://openalex.org/I45050505',
  },
  {
    author_openalex_id: 'https://openalex.org/A6789543210',
    author_name: 'Dr. Hiwot Taddese Alemu',
    publications_count: 20,
    institution_name: 'Addis Ababa University',
    institution_id: 'https://openalex.org/I38484848',
  },
  {
    author_openalex_id: 'https://openalex.org/A7890654321',
    author_name: 'Prof. Dawit Milkias Liben',
    publications_count: 18,
    institution_name: 'Bahir Dar University',
    institution_id: 'https://openalex.org/I39595959',
  },
  {
    author_openalex_id: 'https://openalex.org/A8901765432',
    author_name: 'Dr. Ruth Tibebu Zenebe',
    publications_count: 15,
    institution_name: 'Jimma University',
    institution_id: 'https://openalex.org/I40606060',
  }
];

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = Math.min(parseInt(searchParams.get('limit') || '10'), 50);

    // Return the first N items from sample data
    const topExperts = sampleTopExperts.slice(0, limit);
    
    return NextResponse.json(topExperts);

  } catch (error) {
    console.error('GET /api/weekly/top-experts error:', error);
    return NextResponse.json([]);
  }
}