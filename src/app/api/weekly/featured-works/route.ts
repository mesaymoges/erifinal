import { NextRequest, NextResponse } from 'next/server';

// Sample data that matches the expected format
const sampleFeaturedWorks = [
  {
    openalex_id: 'https://openalex.org/W4367891234',
    title: 'Machine Learning Applications in Ethiopian Agriculture: A Comprehensive Review',
    publication_date: '2024-03-15',
    host_venue: 'Journal of African Agricultural Research',
    is_oa: true,
    cover_url: 'https://via.placeholder.com/300x400/0066CC/FFFFFF?text=ML+Agriculture',
    institution_name: 'Addis Ababa University',
    institution_id: 'https://openalex.org/I38484848',
  },
  {
    openalex_id: 'https://openalex.org/W4398765432',
    title: 'Climate Change Adaptation Strategies in Sub-Saharan Africa: Evidence from Ethiopia',
    publication_date: '2024-02-28',
    host_venue: 'Environmental Science & Policy',
    is_oa: false,
    cover_url: 'https://via.placeholder.com/300x400/009900/FFFFFF?text=Climate+Research',
    institution_name: 'Bahir Dar University',
    institution_id: 'https://openalex.org/I39595959',
  },
  {
    openalex_id: 'https://openalex.org/W4312456789',
    title: 'Quantum Computing Algorithms for Cryptographic Security Enhancement',
    publication_date: '2024-01-20',
    host_venue: 'Nature Quantum Information',
    is_oa: true,
    cover_url: 'https://via.placeholder.com/300x400/6600CC/FFFFFF?text=Quantum+Computing',
    institution_name: 'Jimma University',
    institution_id: 'https://openalex.org/I40606060',
  },
  {
    openalex_id: 'https://openalex.org/W4345678901',
    title: 'Biodiversity Conservation in the Ethiopian Highlands: Community-Based Approaches',
    publication_date: '2023-12-10',
    host_venue: 'Conservation Biology',
    is_oa: true,
    cover_url: 'https://via.placeholder.com/300x400/228B22/FFFFFF?text=Biodiversity',
    institution_name: 'Mekelle University',
    institution_id: 'https://openalex.org/I41717171',
  },
  {
    openalex_id: 'https://openalex.org/W4378901234',
    title: 'Renewable Energy Integration in Developing Nations: A Case Study of Solar Power in Ethiopia',
    publication_date: '2023-11-25',
    host_venue: 'Renewable and Sustainable Energy Reviews',
    is_oa: false,
    cover_url: 'https://via.placeholder.com/300x400/FF6600/FFFFFF?text=Solar+Energy',
    institution_name: 'Hawassa University',
    institution_id: 'https://openalex.org/I42828282',
  },
  {
    openalex_id: 'https://openalex.org/W4389012345',
    title: 'Traditional Medicine and Modern Healthcare: Ethnobotanical Studies in Northern Ethiopia',
    publication_date: '2023-10-18',
    host_venue: 'Journal of Ethnopharmacology',
    is_oa: true,
    cover_url: 'https://via.placeholder.com/300x400/8B4513/FFFFFF?text=Ethnobotany',
    institution_name: 'Gondar University',
    institution_id: 'https://openalex.org/I43939393',
  },
  {
    openalex_id: 'https://openalex.org/W4356789012',
    title: 'Water Resource Management in Arid Regions: Innovative Solutions from the Horn of Africa',
    publication_date: '2023-09-30',
    host_venue: 'Water Resources Research',
    is_oa: false,
    cover_url: 'https://via.placeholder.com/300x400/4682B4/FFFFFF?text=Water+Management',
    institution_name: 'Haramaya University',
    institution_id: 'https://openalex.org/I45050505',
  },
  {
    openalex_id: 'https://openalex.org/W4367890123',
    title: 'Educational Technology in Low-Resource Settings: Digital Learning Platforms for Ethiopian Students',
    publication_date: '2023-08-15',
    host_venue: 'Computers & Education',
    is_oa: true,
    cover_url: 'https://via.placeholder.com/300x400/DC143C/FFFFFF?text=EdTech',
    institution_name: 'Addis Ababa University',
    institution_id: 'https://openalex.org/I38484848',
  }
];

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = Math.min(parseInt(searchParams.get('limit') || '8'), 50);

    // Return the first N items from sample data
    const featuredWorks = sampleFeaturedWorks.slice(0, limit);
    
    return NextResponse.json(featuredWorks);
  } catch (error) {
    console.error('GET /api/weekly/featured-works error:', error);
    return NextResponse.json([]);
  }
}